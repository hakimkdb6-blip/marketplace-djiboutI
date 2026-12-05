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
import { orders as initialOrders } from "@/data/mock";
import type { Order } from "@/types";

const SESSION_ORDERS_KEY = "souq-checkout-orders-v1";

interface OrdersContextValue {
  orders: Order[];
  addOrders: (newOrders: Order[]) => void;
  updateOrder: (orderId: string, updater: (order: Order) => Order) => void;
}

const OrdersContext = createContext<OrdersContextValue | null>(null);

function cloneInitial(): Order[] {
  return initialOrders.map((o) => ({
    ...o,
    items: o.items.map((i) => ({ ...i })),
  }));
}

function readSessionOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(SESSION_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch {
    return [];
  }
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(cloneInitial);

  useEffect(() => {
    const extra = readSessionOrders();
    if (extra.length === 0) return;
    const id = window.requestAnimationFrame(() => {
      setOrders((prev) => {
        const existingIds = new Set(prev.map((o) => o.id));
        const uniqueExtra = extra.filter((o) => !existingIds.has(o.id));
        return uniqueExtra.length > 0 ? [...uniqueExtra, ...prev] : prev;
      });
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const addOrders = useCallback((newOrders: Order[]) => {
    setOrders((prev) => {
      const next = [...newOrders, ...prev];
      if (typeof window !== "undefined") {
        try {
          const initialIds = new Set(initialOrders.map((o) => o.id));
          const sessionOnly = next.filter((o) => !initialIds.has(o.id));
          window.sessionStorage.setItem(
            SESSION_ORDERS_KEY,
            JSON.stringify(sessionOnly),
          );
        } catch {
          // Ignore storage errors.
        }
      }
      return next;
    });
  }, []);

  const updateOrder = useCallback(
    (orderId: string, updater: (order: Order) => Order) => {
      setOrders((prev) => {
        const next = prev.map((o) => (o.id === orderId ? updater(o) : o));
        if (typeof window !== "undefined") {
          try {
            const initialIds = new Set(initialOrders.map((o) => o.id));
            const sessionOnly = next.filter((o) => !initialIds.has(o.id));
            window.sessionStorage.setItem(
              SESSION_ORDERS_KEY,
              JSON.stringify(sessionOnly),
            );
          } catch {
            // Ignore storage errors.
          }
        }
        return next;
      });
    },
    [],
  );

  const value = useMemo<OrdersContextValue>(
    () => ({ orders, addOrders, updateOrder }),
    [orders, addOrders, updateOrder],
  );

  return (
    <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) throw new Error("useOrders must be used within OrdersProvider");
  return ctx;
}
