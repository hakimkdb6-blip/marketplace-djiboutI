import { currentUser, getProductById } from "@/data/mock";
import type { CartItem, ListingType, Product, ProductCondition } from "@/types";

/** Default stock when a new listing does not set `stock`. */
export const NEW_PRODUCT_DEFAULT_STOCK = 5;

export type CartErrorCode =
  | "exchange_only"
  | "own_product"
  | "out_of_stock"
  | "second_hand"
  | "unavailable";

export function isPurchasableListing(listingType: ListingType): boolean {
  return listingType === "sale" || listingType === "both";
}

export function isSecondHand(condition: ProductCondition): boolean {
  return condition !== "new";
}

export function getAvailableQuantity(product: Product): number {
  if (isSecondHand(product.condition)) return 1;
  const stock = product.stock ?? NEW_PRODUCT_DEFAULT_STOCK;
  return Math.max(1, Math.floor(stock));
}

export function lineSubtotal(unitPrice: number, quantity: number): number {
  return Math.round(unitPrice) * Math.round(quantity);
}

export function productsSubtotal(items: Pick<CartItem, "unitPrice" | "quantity">[]): number {
  return items.reduce((sum, item) => sum + lineSubtotal(item.unitPrice, item.quantity), 0);
}

export function cartItemFromProduct(product: Product, quantity: number): CartItem {
  const availableQuantity = getAvailableQuantity(product);
  return {
    id: `cart-${product.id}`,
    productId: product.id,
    productTitle: product.title,
    productImage: product.images[0],
    sellerId: product.seller.id,
    sellerName: product.seller.name,
    unitPrice: Math.round(product.priceDJF),
    quantity,
    availableQuantity,
    condition: product.condition,
    listingType: product.listingType,
    categoryId: product.categoryId,
  };
}

function listingUnavailable(product: Product): boolean {
  return product.status === "sold" || product.status === "inactive";
}

export function validateAdd(product: Product | undefined, nextQuantity: number): CartErrorCode | null {
  if (!product || listingUnavailable(product)) return "unavailable";
  if (!isPurchasableListing(product.listingType)) return "exchange_only";
  if (product.seller.id === currentUser.id) return "own_product";
  const available = getAvailableQuantity(product);
  if (isSecondHand(product.condition) && nextQuantity > 1) return "second_hand";
  if (nextQuantity > available || nextQuantity < 1) return "out_of_stock";
  return null;
}

/** Drop entries that are no longer sellable and clamp quantities to stock. */
export function reconcileCart(items: CartItem[]): CartItem[] {
  const next: CartItem[] = [];
  for (const item of items) {
    const product = getProductById(item.productId);
    if (!product || listingUnavailable(product)) continue;
    if (!isPurchasableListing(product.listingType)) continue;
    if (product.seller.id === currentUser.id) continue;
    const available = getAvailableQuantity(product);
    const quantity = Math.min(Math.max(1, Math.floor(item.quantity)), available);
    if (isSecondHand(product.condition) && quantity !== 1) continue;
    next.push(cartItemFromProduct(product, quantity));
  }
  return next;
}
