"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Send, Copy, Trash2, Check, CheckCheck, Package, ArrowLeftRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { currentUser, getProductById, getUserById } from "@/data/mock";
import { formatDate, formatDJF } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import { useMessages } from "@/components/dashboard/messages/MessagesContext";
import type { Message } from "@/types";

const MAX_CHARS = 500;

function formatTime(iso: string, locale: string) {
  const map: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar-DJ", so: "so-SO" };
  return new Intl.DateTimeFormat(map[locale] ?? "fr-FR", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
}

function dayKey(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export default function DashboardConversationPage() {
  const params = useParams<{ conversationId: string }>();
  const conversationId = params.conversationId;
  const { t, locale } = useI18n();
  const { conversations, markConversationRead, sendMessage, deleteOwnMessage } = useMessages();
  const [draft, setDraft] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Message | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const m = t.dashboard.messages;
  const conversation = conversations.find((c) => c.id === conversationId);

  useEffect(() => {
    if (conversationId) markConversationRead(conversationId);
  }, [conversationId, markConversationRead, conversation?.unreadCount]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [conversation?.messages.length, conversationId]);

  const otherUser = useMemo(() => {
    if (!conversation) return undefined;
    const otherId = conversation.participantIds.find((id) => id !== currentUser.id) ?? conversation.participantIds[0];
    return getUserById(otherId);
  }, [conversation]);

  const product = conversation?.productId ? getProductById(conversation.productId) : undefined;

  if (!conversation) {
    return (
      <div className="space-y-6">
        <Link href="/dashboard/messages" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
          {m.chat.backToInbox}
        </Link>
        <div className="card-base p-8 text-center">
          <h1 className="font-display text-xl font-semibold text-text">{m.empty.title}</h1>
          <p className="mt-2 text-sm text-text-muted">{m.empty.body}</p>
        </div>
      </div>
    );
  }

  function handleSend() {
    const trimmed = draft.trim();
    if (!trimmed || !conversation) return;
    sendMessage(conversation.id, trimmed.slice(0, MAX_CHARS));
    setDraft("");
    textareaRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  async function handleCopy(message: Message) {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      setTimeout(() => setCopiedId((curr) => (curr === message.id ? null : curr)), 1500);
    } catch {
      // clipboard may be unavailable; ignore silently in mock UI
    }
  }

  function handleDeleteConfirm() {
    if (!deleteTarget || !conversation) return;
    deleteOwnMessage(conversation.id, deleteTarget.id);
    setDeleteTarget(null);
  }

  const groups: { key: string; label: string; items: Message[] }[] = [];
  for (const msg of conversation.messages) {
    const key = dayKey(msg.createdAt);
    const d = new Date(msg.createdAt);
    const now = new Date();
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    let label = formatDate(msg.createdAt, locale);
    if (d.toDateString() === now.toDateString()) label = m.chat.today;
    else if (d.toDateString() === yesterday.toDateString()) label = m.chat.yesterday;
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(msg);
    else groups.push({ key, label, items: [msg] });
  }

  const listingTypeLabel = product
    ? product.listingType === "sale"
      ? m.product.sale
      : product.listingType === "exchange"
      ? m.product.exchange
      : m.product.both
    : null;

  return (
    <div className="space-y-4">
      <div className="card-base overflow-hidden">
        <div className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-5">
          <Link
            href="/dashboard/messages"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-text-muted transition hover:bg-surface-alt hover:text-text"
            aria-label={m.chat.backToInbox}
          >
            <ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" />
          </Link>

          <div className="relative shrink-0">
            <img
              src={otherUser?.avatar ?? "/placeholder-avatar.png"}
              alt={otherUser?.name ?? ""}
              className="h-11 w-11 rounded-full object-cover"
            />
            <span
              className={`absolute bottom-0 end-0 h-3 w-3 rounded-full border-2 border-surface ${conversation.online ? "bg-emerald-500" : "bg-text-muted/40"}`}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="truncate font-display text-lg font-semibold text-text">{otherUser?.name ?? "—"}</h1>
              <span className={`inline-flex items-center gap-1.5 text-xs ${conversation.online ? "text-emerald-600" : "text-text-muted"}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${conversation.online ? "bg-emerald-500" : "bg-text-muted/50"}`} aria-hidden="true" />
                {conversation.online ? m.chat.online : m.chat.offline}
              </span>
            </div>
            {product && <p className="truncate text-xs text-text-muted">{product.title[locale]}</p>}
          </div>

          {product && (
            <Link href={`/products/${product.id}`} className="hidden sm:inline-flex">
              <Button variant="secondary" size="sm" className="gap-2">
                <Package size={15} aria-hidden="true" />
                {m.chat.viewProduct}
              </Button>
            </Link>
          )}
        </div>

        {product && (
          <div className="border-b border-border bg-surface-alt/40 px-4 py-4 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-surface">
                  <Image src={product.images[0]} alt={product.title[locale]} fill className="object-cover" sizes="56px" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{m.chat.relatedProduct}</p>
                  <p className="truncate text-sm font-medium text-text">{product.title[locale]}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                    {listingTypeLabel && <Badge tone="muted" className="px-2 py-0.5">{listingTypeLabel}</Badge>}
                    {(product.listingType === "sale" || product.listingType === "both") && (
                      <span>{formatDJF(product.priceDJF)}</span>
                    )}
                    {(product.listingType === "exchange" || product.listingType === "both") && product.exchangeValueDJF && (
                      <span>{m.product.exchange}: {formatDJF(product.exchangeValueDJF)}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {conversation.exchangeId && (
                  <Link href="/dashboard/exchanges" className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-muted hover:text-text">
                    <ArrowLeftRight size={14} aria-hidden="true" />
                    {m.chat.exchangeProposal}
                  </Link>
                )}
                <Link href={`/products/${product.id}`} className="sm:hidden">
                  <Button variant="secondary" size="sm">{m.chat.viewProduct}</Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        <div className="h-[min(56vh,38rem)] overflow-y-auto px-4 py-5 sm:px-5" aria-live="polite">
          {conversation.messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-sm text-text-muted">
              {m.chat.noMessages}
            </div>
          ) : (
            <div className="space-y-6">
              {groups.map((group) => (
                <div key={group.key} className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-px flex-1 bg-border" />
                    <span className="text-xs font-medium text-text-muted">{group.label}</span>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  {group.items.map((msg) => {
                    const mine = msg.senderId === currentUser.id;
                    return (
                      <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[85%] sm:max-w-[70%] ${mine ? "items-end" : "items-start"} flex flex-col gap-1`}>
                          <div
                            className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                              mine
                                ? "bg-primary text-white rounded-ee-md"
                                : "bg-surface-alt text-text border border-border rounded-es-md"
                            }`}
                          >
                            <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                          </div>
                          <div className={`flex items-center gap-2 px-1 text-[11px] ${mine ? "text-text-muted" : "text-text-muted"}`}>
                            <span>{formatTime(msg.createdAt, locale)}</span>
                            {mine && (
                              <span className="inline-flex items-center gap-1" aria-label={msg.readAt ? m.chat.read : m.chat.unread}>
                                {msg.readAt ? <CheckCheck size={14} className="text-primary" aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}
                              </span>
                            )}
                            {mine && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(msg)}
                                  className="inline-flex items-center gap-1 rounded px-1 py-0.5 hover:bg-surface-alt hover:text-text"
                                  aria-label={m.chat.copy}
                                >
                                  <Copy size={12} aria-hidden="true" />
                                  <span className="hidden sm:inline">{copiedId === msg.id ? "OK" : m.chat.copy}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(msg)}
                                  className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-danger/80 hover:bg-danger/5 hover:text-danger"
                                  aria-label={m.chat.delete}
                                >
                                  <Trash2 size={12} aria-hidden="true" />
                                  <span className="hidden sm:inline">{m.chat.delete}</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
              <div ref={endRef} />
            </div>
          )}
        </div>

        <div className="border-t border-border bg-surface px-4 py-4 sm:px-5">
          <div className="flex items-end gap-3">
            <div className="min-w-0 flex-1">
              <label htmlFor="message-draft" className="sr-only">{m.chat.messagePlaceholder}</label>
              <textarea
                id="message-draft"
                ref={textareaRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value.slice(0, MAX_CHARS))}
                onKeyDown={handleKeyDown}
                rows={2}
                placeholder={m.chat.messagePlaceholder}
                className="input min-h-[52px] w-full resize-none py-3"
              />
              <div className="mt-2 flex items-center justify-between gap-3 text-xs text-text-muted">
                <span className="hidden sm:inline">{m.chat.enterHint}</span>
                <span className="ms-auto">{m.chat.charCount.replace("{count}", String(draft.length)).replace("{max}", String(MAX_CHARS))}</span>
              </div>
            </div>
            <Button
              type="button"
              onClick={handleSend}
              disabled={!draft.trim()}
              className="shrink-0 gap-2"
              aria-label={m.chat.send}
            >
              <Send size={16} className="rtl:rotate-180" aria-hidden="true" />
              <span className="hidden sm:inline">{m.chat.send}</span>
            </Button>
          </div>
        </div>
      </div>

      {deleteTarget && (
        <DashboardConfirmDialog
          title={m.chat.deleteTitle}
          body={m.chat.deleteBody}
          confirmLabel={m.chat.deleteConfirm}
          cancelLabel={m.chat.deleteCancel}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteTarget(null)}
          tone="danger"
        />
      )}
    </div>
  );
}