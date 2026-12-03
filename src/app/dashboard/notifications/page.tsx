"use client";

import { useMemo, useState, type ComponentType } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  MessageSquare,
  ArrowLeftRight,
  CheckCircle2,
  XCircle,
  Ban,
  PackageCheck,
  Truck,
  CircleCheckBig,
  Heart,
  CheckCheck,
  Trash2,
  Circle,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import { useNotifications } from "@/components/dashboard/notifications/NotificationsContext";
import type { Notification, NotificationType } from "@/types";

type Filter = "all" | "unread" | "read";

const typeIcons: Record<NotificationType, ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean }>> = {
  NEW_MESSAGE: MessageSquare,
  NEW_EXCHANGE_PROPOSAL: ArrowLeftRight,
  EXCHANGE_ACCEPTED: CheckCircle2,
  EXCHANGE_REJECTED: XCircle,
  EXCHANGE_CANCELLED: Ban,
  ORDER_CONFIRMED: PackageCheck,
  ORDER_SHIPPED: Truck,
  ORDER_DELIVERED: CircleCheckBig,
  PRODUCT_FAVORITED: Heart,
};

function formatNotificationTime(iso: string, locale: string) {
  const d = new Date(iso);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const map: Record<string, string> = { fr: "fr-FR", en: "en-US", ar: "ar-DJ", so: "so-SO" };
  const loc = map[locale] ?? "fr-FR";
  if (sameDay) {
    return new Intl.DateTimeFormat(loc, { hour: "2-digit", minute: "2-digit" }).format(d);
  }
  return formatDate(iso, locale);
}

export default function DashboardNotificationsPage() {
  const { t, locale } = useI18n();
  const router = useRouter();
  const { notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification } = useNotifications();
  const [filter, setFilter] = useState<Filter>("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const n = t.dashboard.notifications;

  const filtered = useMemo(() => {
    return [...notifications]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((item) => {
        if (filter === "unread") return !item.isRead;
        if (filter === "read") return item.isRead;
        return true;
      });
  }, [notifications, filter]);

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: n.filters.all },
    { id: "unread", label: n.filters.unread },
    { id: "read", label: n.filters.read },
  ];

  const emptyState = (() => {
    if (filter === "unread") return { title: n.empty.unreadTitle, body: n.empty.unreadBody };
    if (filter === "read") return { title: n.empty.readTitle, body: n.empty.readBody };
    return { title: n.empty.title, body: n.empty.body };
  })();

  function handleOpen(notification: Notification) {
    markAsRead(notification.id);
    if (notification.targetUrl) {
      router.push(notification.targetUrl);
    }
  }

  function handleDeleteConfirm() {
    if (!deleteId) return;
    deleteNotification(deleteId);
    setDeleteId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="font-display text-2xl font-semibold text-text sm:text-3xl">{n.title}</h1>
            {unreadCount > 0 && (
              <Badge tone="primary" className="rounded-full px-2.5 py-1 text-xs">
                {n.unreadBadge.replace("{count}", String(unreadCount))}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-text-muted">{n.subtitle}</p>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
          className="sm:self-auto"
        >
          <CheckCheck size={16} aria-hidden={true} />
          {unreadCount === 0 ? n.allRead : n.markAllRead}
        </Button>
      </div>

      <div className="card-base p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={n.filters.all}>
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

          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-surface-alt text-text-muted">
                <Bell size={28} aria-hidden={true} />
              </div>
              <h2 className="font-display text-lg font-semibold text-text">{emptyState.title}</h2>
              <p className="mt-2 max-w-md text-sm text-text-muted">{emptyState.body}</p>
            </div>
          ) : (
            <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
              {filtered.map((notification) => {
                const Icon = typeIcons[notification.type] ?? Bell;
                const unread = !notification.isRead;
                return (
                  <article
                    key={notification.id}
                    className={`flex flex-col gap-3 p-4 transition sm:flex-row sm:items-start sm:gap-4 sm:p-5 ${
                      unread ? "bg-primary-soft/20" : "bg-surface hover:bg-surface-alt/40"
                    }`}
                  >
                    <div className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                      unread ? "bg-primary/10 text-primary" : "bg-surface-alt text-text-muted"
                    }`}>
                      <Icon size={20} aria-hidden={true} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => handleOpen(notification)}
                        className="block w-full text-start rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                        aria-label={`${n.actions.open}: ${notification.title}`}
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className={`text-sm sm:text-base ${unread ? "font-semibold text-text" : "font-medium text-text"}`}>
                                {notification.title}
                              </p>
                              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                unread ? "bg-primary/10 text-primary" : "bg-surface-alt text-text-muted"
                              }`}>
                                <Circle size={8} className={unread ? "fill-current" : ""} aria-hidden={true} />
                                {unread ? n.status.unread : n.status.read}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-text-muted">{n.types[notification.type]}</p>
                          </div>
                          <time
                            dateTime={notification.createdAt}
                            className="shrink-0 text-xs text-text-muted"
                          >
                            {formatNotificationTime(notification.createdAt, locale)}
                          </time>
                        </div>

                        <p className={`mt-2 text-sm leading-6 ${unread ? "text-text" : "text-text-muted"}`}>
                          {notification.message}
                        </p>
                      </button>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {unread && (
                          <button
                            type="button"
                            onClick={() => markAsRead(notification.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-text-muted transition hover:bg-surface-alt hover:text-text"
                          >
                            <CheckCheck size={14} aria-hidden={true} />
                            {n.actions.markRead}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteId(notification.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-medium text-danger transition hover:bg-danger/5"
                          aria-label={`${n.actions.delete}: ${notification.title}`}
                        >
                          <Trash2 size={14} aria-hidden={true} />
                          {n.actions.delete}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {deleteId && (
        <DashboardConfirmDialog
          title={n.actions.deleteTitle}
          body={n.actions.deleteBody}
          confirmLabel={n.actions.deleteConfirm}
          cancelLabel={n.actions.deleteCancel}
          tone="danger"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
