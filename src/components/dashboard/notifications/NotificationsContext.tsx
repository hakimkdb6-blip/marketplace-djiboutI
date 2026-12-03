"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { notifications as initialNotifications } from "@/data/mock";
import type { Notification } from "@/types";

interface NotificationsContextValue {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null);

function cloneInitial(): Notification[] {
  return initialNotifications.map((n) => ({ ...n }));
}

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(cloneInitial);

  const value = useMemo<NotificationsContextValue>(() => {
    const unreadCount = notifications.reduce((sum, n) => sum + (n.isRead ? 0 : 1), 0);

    return {
      notifications,
      unreadCount,
      markAsRead: (id) => {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id && !n.isRead ? { ...n, isRead: true } : n))
        );
      },
      markAllAsRead: () => {
        setNotifications((prev) =>
          prev.some((n) => !n.isRead) ? prev.map((n) => (n.isRead ? n : { ...n, isRead: true })) : prev
        );
      },
      deleteNotification: (id) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      },
    };
  }, [notifications]);

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}
