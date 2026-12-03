"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { conversations as initialConversations, currentUser } from "@/data/mock";
import type { Conversation, Message } from "@/types";

interface MessagesContextValue {
  conversations: Conversation[];
  getConversation: (id: string) => Conversation | undefined;
  markConversationRead: (id: string) => void;
  sendMessage: (conversationId: string, content: string) => void;
  deleteOwnMessage: (conversationId: string, messageId: string) => void;
}

const MessagesContext = createContext<MessagesContextValue | null>(null);

function cloneInitial(): Conversation[] {
  return initialConversations.map((c) => ({
    ...c,
    messages: c.messages.map((m) => ({ ...m })),
  }));
}

export function MessagesProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(cloneInitial);

  const value = useMemo<MessagesContextValue>(
    () => ({
      conversations,
      getConversation: (id) => conversations.find((c) => c.id === id),
      markConversationRead: (id) => {
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== id) return c;
            const now = new Date().toISOString();
            let changed = false;
            const messages = c.messages.map((m) => {
              if (m.senderId !== currentUser.id && !m.readAt) {
                changed = true;
                return { ...m, readAt: now };
              }
              return m;
            });
            if (!changed && c.unreadCount === 0) return c;
            return { ...c, messages, unreadCount: 0 };
          })
        );
      },
      sendMessage: (conversationId, content) => {
        const trimmed = content.trim();
        if (!trimmed) return;
        const now = new Date().toISOString();
        const message: Message = {
          id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          senderId: currentUser.id,
          content: trimmed,
          createdAt: now,
          readAt: now,
        };
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== conversationId) return c;
            return {
              ...c,
              messages: [...c.messages, message],
              lastMessage: trimmed,
              lastMessageAt: now,
            };
          })
        );
      },
      deleteOwnMessage: (conversationId, messageId) => {
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== conversationId) return c;
            const messages = c.messages.filter((m) => !(m.id === messageId && m.senderId === currentUser.id));
            if (messages.length === c.messages.length) return c;
            const last = messages[messages.length - 1];
            return {
              ...c,
              messages,
              lastMessage: last?.content ?? "",
              lastMessageAt: last?.createdAt ?? c.lastMessageAt,
            };
          })
        );
      },
    }),
    [conversations]
  );

  return <MessagesContext.Provider value={value}>{children}</MessagesContext.Provider>;
}

export function useMessages() {
  const ctx = useContext(MessagesContext);
  if (!ctx) throw new Error("useMessages must be used within MessagesProvider");
  return ctx;
}
