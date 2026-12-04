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
import {
  cartItemFromProduct,
  productsSubtotal,
  reconcileCart,
  validateAdd,
  type CartErrorCode,
} from "@/lib/cart/rules";
import type { CartItem, CheckoutReceipt, Product } from "@/types";

const CART_STORAGE_KEY = "souq-cart-v1";
const RECEIPT_STORAGE_KEY = "souq-last-receipt-v1";

export type CartActionResult =
  | { ok: true }
  | { ok: false; error: CartErrorCode };

interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  subtotalDJF: number;
  hydrated: boolean;
  lastReceipt: CheckoutReceipt | null;
  addItem: (product: Product, quantity?: number) => CartActionResult;
  updateQuantity: (productId: string, quantity: number) => CartActionResult;
  removeItem: (productId: string) => void;
  clearCart: () => void;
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

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [lastReceipt, setLastReceiptState] = useState<CheckoutReceipt | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setItems(readStoredCart());
    setLastReceiptState(readStoredReceipt());
    setHydrated(true);
  }, []);

  const persistItems = useCallback((next: CartItem[]) => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in frontend-only mode.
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
    persistItems([]);
  }, [persistItems]);

  const value = useMemo<CartContextValue>(() => {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotalDJF = productsSubtotal(items);
    return {
      items,
      totalQuantity,
      subtotalDJF,
      hydrated,
      lastReceipt,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      setLastReceipt,
    };
  }, [
    items,
    hydrated,
    lastReceipt,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    setLastReceipt,
  ]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
