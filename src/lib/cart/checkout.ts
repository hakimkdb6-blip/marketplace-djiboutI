import { getProductById } from "@/data/mock";
import type {
  CartItem,
  CheckoutCustomer,
  DeliveryMethod,
  Order,
  OrderItem,
} from "@/types";
import { isSecondHand, lineSubtotal, productsSubtotal, validateAdd } from "./rules";
import { calculateShippingFee, estimatedCourierDate, grandTotal, sellerCount } from "./shipping";

export type CheckoutErrorCode =
  | "name"
  | "phone"
  | "email"
  | "address"
  | "city"
  | "method"
  | "cart"
  | "stock"
  | "unavailable"
  | "own_product"
  | "exchange_only";

export interface CheckoutDraft {
  items: CartItem[];
  customer: CheckoutCustomer;
  method: DeliveryMethod | "";
  phoneValid: boolean;
  emailValid: boolean;
}

export function validateCheckout(draft: CheckoutDraft): CheckoutErrorCode | null {
  if (draft.items.length === 0) return "cart";
  if (!draft.customer.fullName.trim()) return "name";
  if (!draft.phoneValid) return "phone";
  if (!draft.emailValid) return "email";
  if (draft.method !== "SELF_ARRANGED" && draft.method !== "PARTNER_COURIER") return "method";
  if (draft.method === "PARTNER_COURIER") {
    if (!draft.customer.address.trim()) return "address";
    if (!draft.customer.city.trim()) return "city";
  }
  for (const item of draft.items) {
    const product = getProductById(item.productId);
    const error = validateAdd(product, item.quantity);
    if (error === "out_of_stock" || error === "second_hand") return "stock";
    if (error === "own_product") return "own_product";
    if (error === "exchange_only") return "exchange_only";
    if (error) return "unavailable";
    if (Math.round(product!.priceDJF) !== Math.round(item.unitPrice)) return "unavailable";
    if (lineSubtotal(item.unitPrice, item.quantity) !== Math.round(item.unitPrice) * Math.round(item.quantity)) return "unavailable";
    if (isSecondHand(item.condition) && item.quantity !== 1) return "stock";
  }
  return null;
}

function orderItem(item: CartItem): OrderItem {
  const quantity = Math.round(item.quantity);
  const unitPriceDJF = Math.round(item.unitPrice);
  return {
    productId: item.productId,
    title: item.productTitle,
    image: item.productImage,
    categoryId: item.categoryId,
    condition: item.condition,
    quantity,
    unitPriceDJF,
    subtotalDJF: lineSubtotal(unitPriceDJF, quantity),
  };
}

function nextOrderNumber(existing: string[], offset: number): string {
  let max = 0;
  for (const value of existing) {
    const match = /SD-\d{4}-(\d+)/.exec(value);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return `SD-2026-${String(max + 1 + offset).padStart(4, "0")}`;
}

export function buildCheckoutOrders(input: {
  items: CartItem[];
  customer: CheckoutCustomer;
  method: DeliveryMethod;
  buyerId: string;
  existingOrderNumbers: string[];
}): Order[] {
  const groups = new Map<string, CartItem[]>();
  for (const item of input.items) {
    const list = groups.get(item.sellerId) ?? [];
    list.push(item);
    groups.set(item.sellerId, list);
  }

  const now = new Date().toISOString();
  const feeEach = calculateShippingFee(input.method, 1);
  const address = [input.customer.address.trim(), input.customer.city.trim()].filter(Boolean).join(", ");
  const instructions = input.customer.instructions.trim();
  const addressWithNotes = [address, instructions].filter(Boolean).join(" — ");
  const orders: Order[] = [];
  let index = 0;

  for (const [sellerId, items] of groups) {
    const orderItems = items.map(orderItem);
    const subtotalDJF = productsSubtotal(items);
    const deliveryFeeDJF = input.method === "PARTNER_COURIER" ? feeEach : 0;
    const totalDJF = grandTotal(subtotalDJF, deliveryFeeDJF);
    orders.push({
      id: `ord-${Date.now().toString(36)}-${sellerId}-${index}`,
      orderNumber: nextOrderNumber(input.existingOrderNumbers, index),
      buyerId: input.buyerId,
      sellerId,
      items: orderItems,
      status: "PENDING",
      paymentStatus: "UNPAID",
      paymentMethod: "SIMULATED_UNPAID",
      subtotalDJF,
      deliveryFeeDJF,
      totalDJF,
      deliveryMethod: input.method === "PARTNER_COURIER" ? "courier" : "handoff",
      deliveryAddress: input.method === "PARTNER_COURIER" ? addressWithNotes : undefined,
      handoffLocation:
        input.method === "SELF_ARRANGED"
          ? [input.customer.city.trim() || address, instructions].filter(Boolean).join(" — ")
          : undefined,
      estimatedDeliveryDate: input.method === "PARTNER_COURIER" ? estimatedCourierDate() : undefined,
      createdAt: now,
      updatedAt: now,
    });
    index += 1;
  }

  const subtotal = productsSubtotal(input.items);
  const shipping = calculateShippingFee(input.method, sellerCount(input.items.map((item) => item.sellerId)));
  const expected = grandTotal(subtotal, shipping);
  const actual = orders.reduce((sum, order) => sum + order.totalDJF, 0);
  if (actual !== expected) {
    throw new Error("Checkout total drifted from subtotal plus shipping.");
  }
  return orders;
}
