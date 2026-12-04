import { getProductById } from "@/data/mock";
import type {
  CartItem,
  CheckoutCustomer,
  DeliveryMethod,
  Order,
  OrderItem,
  OrderPaymentStatus,
  PaymentMethod,
} from "@/types";
import { isSecondHand, lineSubtotal, productsSubtotal, validateAdd } from "./rules";
import {
  calculateShippingFee,
  estimatedCourierDate,
  grandTotal,
  sellerCount,
} from "./shipping";

export type CheckoutErrorCode =
  | "name"
  | "phone"
  | "email"
  | "address"
  | "city"
  | "method"
  | "paymentMethod"
  | "mobilePhone"
  | "mobileConfirm"
  | "cardNumber"
  | "cardExpiry"
  | "cardName"
  | "cardCvv"
  | "paymentFailed"
  | "cart"
  | "stock"
  | "unavailable"
  | "own_product"
  | "exchange_only";

export type SimulatedPaymentOutcome = "SUCCESS" | "FAILURE";

export interface CheckoutDraft {
  items: CartItem[];
  customer: CheckoutCustomer;
  method: DeliveryMethod | "";
  paymentMethod: PaymentMethod | "";
  mobileMoneyPhone: string;
  mobileMoneyConfirmed: boolean;
  cardNumber: string;
  cardExpiry: string;
  cardName: string;
  cardCvv: string;
  paymentOutcome: SimulatedPaymentOutcome;
  phoneValid: boolean;
  emailValid: boolean;
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

function isValidMobileMoneyPhone(value: string): boolean {
  const digits = digitsOnly(value);
  return digits.length >= 8 && digits.length <= 15;
}

function isValidCardNumber(value: string): boolean {
  return /^\d{16}$/.test(digitsOnly(value));
}

function isValidCardExpiry(value: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const month = Number(match[1]);
  return month >= 1 && month <= 12;
}

function isValidCardCvv(value: string): boolean {
  return /^\d{3,4}$/.test(value.trim());
}

export function validateCheckout(draft: CheckoutDraft): CheckoutErrorCode | null {
  if (draft.items.length === 0) return "cart";
  if (!draft.customer.fullName.trim()) return "name";
  if (!draft.phoneValid) return "phone";
  if (!draft.emailValid) return "email";
  if (draft.method !== "SELF_ARRANGED" && draft.method !== "PARTNER_COURIER")
    return "method";
  if (draft.method === "PARTNER_COURIER") {
    if (!draft.customer.address.trim()) return "address";
    if (!draft.customer.city.trim()) return "city";
  }

  if (
    draft.paymentMethod !== "MOBILE_MONEY" &&
    draft.paymentMethod !== "BANK_CARD" &&
    draft.paymentMethod !== "CASH_ON_DELIVERY"
  ) {
    return "paymentMethod";
  }

  if (draft.paymentMethod === "MOBILE_MONEY") {
    if (!isValidMobileMoneyPhone(draft.mobileMoneyPhone)) return "mobilePhone";
    if (!draft.mobileMoneyConfirmed) return "mobileConfirm";
  }

  if (draft.paymentMethod === "BANK_CARD") {
    if (!isValidCardNumber(draft.cardNumber)) return "cardNumber";
    if (!isValidCardExpiry(draft.cardExpiry)) return "cardExpiry";
    if (!draft.cardName.trim()) return "cardName";
    if (!isValidCardCvv(draft.cardCvv)) return "cardCvv";
  }

  if (draft.paymentMethod !== "CASH_ON_DELIVERY" && draft.paymentOutcome === "FAILURE") {
    return "paymentFailed";
  }

  for (const item of draft.items) {
    const product = getProductById(item.productId);
    const error = validateAdd(product, item.quantity);
    if (error === "out_of_stock" || error === "second_hand") return "stock";
    if (error === "own_product") return "own_product";
    if (error === "exchange_only") return "exchange_only";
    if (error) return "unavailable";
    if (Math.round(product!.priceDJF) !== Math.round(item.unitPrice))
      return "unavailable";
    if (
      lineSubtotal(item.unitPrice, item.quantity) !==
      Math.round(item.unitPrice) * Math.round(item.quantity)
    ) {
      return "unavailable";
    }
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

export function resolvePaymentStatus(
  method: PaymentMethod,
  outcome: SimulatedPaymentOutcome,
): OrderPaymentStatus {
  if (method === "CASH_ON_DELIVERY") return "PENDING";
  return outcome === "SUCCESS" ? "PAID" : "FAILED";
}

export function buildCheckoutOrders(input: {
  items: CartItem[];
  customer: CheckoutCustomer;
  method: DeliveryMethod;
  paymentMethod: PaymentMethod;
  paymentStatus: OrderPaymentStatus;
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
  const address = [input.customer.address.trim(), input.customer.city.trim()]
    .filter(Boolean)
    .join(", ");
  const instructions = input.customer.instructions.trim();
  const addressWithNotes = [address, instructions].filter(Boolean).join(" – ");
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
      paymentStatus: input.paymentStatus,
      paymentMethod: input.paymentMethod,
      subtotalDJF,
      deliveryFeeDJF,
      totalDJF,
      deliveryMethod: input.method === "PARTNER_COURIER" ? "courier" : "handoff",
      deliveryAddress:
        input.method === "PARTNER_COURIER" ? addressWithNotes : undefined,
      handoffLocation:
        input.method === "SELF_ARRANGED"
          ? [input.customer.city.trim() || address, instructions]
              .filter(Boolean)
              .join(" – ")
          : undefined,
      estimatedDeliveryDate:
        input.method === "PARTNER_COURIER" ? estimatedCourierDate() : undefined,
      createdAt: now,
      updatedAt: now,
    });
    index += 1;
  }

  const subtotal = productsSubtotal(input.items);
  const shipping = calculateShippingFee(
    input.method,
    sellerCount(input.items.map((item) => item.sellerId)),
  );
  const expected = grandTotal(subtotal, shipping);
  const actual = orders.reduce((sum, order) => sum + order.totalDJF, 0);
  if (actual !== expected) {
    throw new Error("Checkout total drifted from subtotal plus shipping.");
  }
  return orders;
}
