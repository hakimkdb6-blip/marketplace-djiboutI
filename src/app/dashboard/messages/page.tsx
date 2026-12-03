"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, MessageSquare } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { currentUser, getProductById, getUserById } from "@/data/mock";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/components/dashboard/messages/MessagesContext";
import type { Conversation } from "@/types";

type Filter = "all" | "unread" | "read";

function formatConversationTime(iso: string, locale: string) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const map: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar-DJ", so: "so-SO" };
  const loc = map[locale] ?? "fr-FR";
  if (sameDay) return new Intl.DateTimeFormat(loc, { hour: "2-digit", minute: "2-digit" }).format(d);
  return formatDate(iso, locale);
}

function getOtherUser(conversation: Conversation) {
  const otherId = conversation.participantIds.find((id) => id !== currentUser.id) ?? conversation.participantIds[0];
  return getUserById(otherId);
}

export default function DashboardMessagesPage() {
  const { t, locale } = useI18n();
  const { conversations } = useMessages();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const m = t.dashboard.messages;
  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...conversations]
      .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
      .filter((c) => {
        if (filter === "unread" && c.unreadCount === 0) return false;
        if (filter === "read" && c.unreadCount > 0) return false;
        if (!q) return true;
        const other = getOtherUser(c);
        const product = c.productId ? getProductById(c.productId) : undefined;
        const haystack = [
          other?.name,
          product ? Object.values(product.title).join(" ") : undefined,
          c.lastMessage,
          ...c.messages.map((msg) => msg.content),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
  }, [conversations, search, filter]);

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: m.filters.all },
    { id: "unread", label: m.filters.unread },
    { id: "read", label: m.filters.read },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl font-semibold text-text sm:text-3xl">{m.title}</h1>
            {totalUnread > 0 && (
              <Badge tone="primary" className="rounded-full px-2.5 py-1 text-xs">
                {m.unreadBadge.replace("{count}", String(totalUnread))}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-text-muted">{m.subtitle}</p>
        </div>
      </div>

      <div className="card-base p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search size={18} className="absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={m.searchPlaceholder}
                className="input w-full ps-10"
                aria-label={m.searchPlaceholder}
              />
            </div>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={m.filters.all}>
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                    filter === f.id
                      ? "bg-primary text-white"
                      : "bg-surface-alt text-text-muted hover:text-text"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-surface-alt text-text-muted">
                <MessageSquare size={28} aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-semibold text-text">
                {search.trim() || filter !== "all" ? m.noResults : m.empty.title}
              </h2>
              <p className="mt-2 max-w-md text-sm text-text-muted">
                {search.trim() || filter !== "all" ? m.subtitle : m.empty.body}
              </p>
              {!search.trim() && filter === "all" && (
                <Link href="/marketplace" className="mt-5">
                  <Button>{m.empty.browse}</Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
              {filtered.map((conversation) => {
                const other = getOtherUser(conversation);
                const product = conversation.productId ? getProductById(conversation.productId) : undefined;
                const unread = conversation.unreadCount > 0;
                return (
                  <Link
                    key={conversation.id}
                    href={`/dashboard/messages/${conversation.id}`}
                    className={`flex gap-4 p-4 transition hover:bg-surface-alt/60 sm:p-5 ${unread ? "bg-primary-soft/20" : "bg-surface"}`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={other?.avatar ?? "/placeholder-avatar.png"}
                        alt={other?.name ?? ""}
                        className="h-12 w-12 rounded-full object-cover sm:h-14 sm:w-14"
                      />
                      <span
                        className={`absolute bottom-0 end-0 h-3.5 w-3.5 rounded-full border-2 border-surface ${conversation.online ? "bg-emerald-500" : "bg-text-muted/40"}`}
                        title={conversation.online ? m.chat.online : m.chat.offline}
                        aria-label={conversation.online ? m.chat.online : m.chat.offline}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className={`truncate text-sm sm:text-base ${unread ? "font-semibold text-text" : "font-medium text-text"}`}>
                              {other?.name ?? "—"}
                            </p>
                            {unread && <span className="inline-flex h-2 w-2 rounded-full bg-primary" aria-hidden="true" />}
                          </div>
                          {product && (
                            <p className="truncate text-xs text-text-muted">{product.title[locale]}</p>
                          )}
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-2">
                          <span className="text-xs text-text-muted whitespace-nowrap">
                            {formatConversationTime(conversation.lastMessageAt, locale)}
                          </span>
                          {unread && (
                            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-white">
                              {conversation.unreadCount}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-2 flex items-end justify-between gap-3">
                        <p className={`line-clamp-1 text-sm ${unread ? "font-medium text-text" : "text-text-muted"}`}>
                          {conversation.lastMessage || m.chat.noMessages}
                        </p>
                        {product?.images?.[0] && (
                          <div className="relative hidden h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border sm:block">
                            <Image src={product.images[0]} alt={product.title[locale]} fill className="object-cover" sizes="40px" />
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}