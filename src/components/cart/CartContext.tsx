"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getProductById } from "@/data/mock";
import { coupons } from "@/data/mock/coupons";
import {
  cartItemFromProduct,
  productsSubtotal,
  reconcileCart,
  validateAdd,
  type CartErrorCode,
} from "@/lib/cart/rules";
import {
  calculateDiscountAmount,
  toAppliedCoupon,
  validateCoupon,
  type CouponErrorCode,
} from "@/lib/cart/coupons";
import type { AppliedCoupon, CartItem, CheckoutReceipt, Product } from "@/types";

const CART_STORAGE_KEY = "souq-cart-v1";
const RECEIPT_STORAGE_KEY = "souq-last-receipt-v1";
const COUPON_STORAGE_KEY = "souq-cart-coupon-v1";

export type CartActionResult =
  | { ok: true }
  | { ok: false; error: CartErrorCode };

export type CouponActionResult =
  | { ok: true }
  | { ok: false; error: CouponErrorCode };

interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  subtotalDJF: number;
  discountDJF: number;
  totalAfterDiscountDJF: number;
  appliedCoupon: AppliedCoupon | null;
  hydrated: boolean;
  lastReceipt: CheckoutReceipt | null;
  addItem: (product: Product, quantity?: number) => CartActionResult;
  updateQuantity: (productId: string, quantity: number) => CartActionResult;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => CouponActionResult;
  removeCoupon: () => void;
  setLastReceipt: (receipt: CheckoutReceipt | null) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return reconcileCart(parsed as CartItem[]);
  } catch {
    return [];
  }
}

function readStoredReceipt(): CheckoutReceipt | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(RECEIPT_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CheckoutReceipt;
  } catch {
    return null;
  }
}

function readStoredCouponCode(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COUPON_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { code?: unknown };
    return typeof parsed.code === "string" && parsed.code.trim() ? parsed.code : null;
  } catch {
    return null;
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [lastReceipt, setLastReceiptState] = useState<CheckoutReceipt | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setItems(readStoredCart());
      setAppliedCouponCode(readStoredCouponCode());
      setLastReceiptState(readStoredReceipt());
      setHydrated(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const persistItems = useCallback((next: CartItem[]) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in frontend-only mode.
    }
  }, []);

  const persistCouponCode = useCallback((code: string | null) => {
    if (typeof window === "undefined") return;
    try {
      if (code) {
        window.localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify({ code }));
      } else {
        window.localStorage.removeItem(COUPON_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const setLastReceipt = useCallback((receipt: CheckoutReceipt | null) => {
    setLastReceiptState(receipt);
    if (typeof window === "undefined") return;
    try {
      if (receipt) {
        window.sessionStorage.setItem(RECEIPT_STORAGE_KEY, JSON.stringify(receipt));
      } else {
        window.sessionStorage.removeItem(RECEIPT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const addItem = useCallback(
    (product: Product, quantity = 1): CartActionResult => {
      const existing = items.find((item) => item.productId === product.id);
      const nextQuantity = existing ? existing.quantity + quantity : quantity;
      const error = validateAdd(product, nextQuantity);
      if (error) return { ok: false, error };

      const next = existing
        ? items.map((item) =>
            item.productId === product.id
              ? cartItemFromProduct(product, nextQuantity)
              : item,
          )
        : [...items, cartItemFromProduct(product, nextQuantity)];

      setItems(next);
      persistItems(next);
      return { ok: true };
    },
    [items, persistItems],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number): CartActionResult => {
      const product = getProductById(productId);
      const error = validateAdd(product, quantity);
      if (error || !product) {
        return { ok: false, error: error ?? "unavailable" };
      }
      const next = items.map((item) =>
        item.productId === productId ? cartItemFromProduct(product, quantity) : item,
      );
      setItems(next);
      persistItems(next);
      return { ok: true };
    },
    [items, persistItems],
  );

  const removeItem = useCallback(
    (productId: string) => {
      const next = items.filter((item) => item.productId !== productId);
      setItems(next);
      persistItems(next);
    },
    [items, persistItems],
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCouponCode(null);
    persistItems([]);
    persistCouponCode(null);
  }, [persistItems, persistCouponCode]);

  const applyCoupon = useCallback(
    (code: string): CouponActionResult => {
      const subtotalDJF = productsSubtotal(items);
      const result = validateCoupon(code, subtotalDJF, coupons);
      if (!result.ok) return result;
      const normalized = result.coupon.code.trim().toUpperCase();
      setAppliedCouponCode(normalized);
      persistCouponCode(normalized);
      return { ok: true };
    },
    [items, persistCouponCode],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
    persistCouponCode(null);
  }, [persistCouponCode]);

  useEffect(() => {
    if (!hydrated || !appliedCouponCode) return;
    const subtotalDJF = productsSubtotal(items);
    const result = validateCoupon(appliedCouponCode, subtotalDJF, coupons);
    if (!result.ok) {
      const id = window.requestAnimationFrame(() => {
        setAppliedCouponCode(null);
        persistCouponCode(null);
      });
      return () => window.cancelAnimationFrame(id);
    }
  }, [hydrated, appliedCouponCode, items, persistCouponCode]);

  const value = useMemo<CartContextValue>(() => {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalDJF = productsSubtotal(items);

    let appliedCoupon: AppliedCoupon | null = null;
    let discountDJF = 0;
    if (appliedCouponCode) {
      const result = validateCoupon(appliedCouponCode, subtotalDJF, coupons);
      if (result.ok) {
        discountDJF = calculateDiscountAmount(result.coupon, subtotalDJF);
        appliedCoupon = toAppliedCoupon(result.coupon, discountDJF);
      }
    }

    const totalAfterDiscountDJF = Math.max(0, subtotalDJF - discountDJF);

    return {
      items,
      totalQuantity,
      subtotalDJF,
      discountDJF,
      totalAfterDiscountDJF,
      appliedCoupon,
      hydrated,
      lastReceipt,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      applyCoupon,
      removeCoupon,
      setLastReceipt,
    };
  }, [
    items,
    appliedCouponCode,
    hydrated,
    lastReceipt,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    setLastReceipt,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
