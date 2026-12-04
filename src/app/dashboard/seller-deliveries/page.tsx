"use client";

import { useMemo, useState } from "react";
import { Search, Eye, RotateCcw, Truck, PackageCheck, Clock3, ClipboardList } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { currentUser, deliveries as initialDeliveries, orders, users } from "@/data/mock";
import { DELIVERY_STATUSES, applyDeliveryStatusUpdate, deliveryStatusTone, getAllowedDeliveryTransitions } from "@/lib/delivery";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import type { Delivery, DeliveryStatus } from "@/types";

function getOrder(orderId: string) { return orders.find((o) => o.id === orderId); }

export default function SellerDeliveriesPage() {
  const { t, locale } = useI18n();
  const dt = t.dashboard.sellerDeliveries;
  const dts = t.dashboard.deliveries;
  const [items, setItems] = useState<Delivery[]>(initialDeliveries);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | DeliveryStatus>("all");
  const [detail, setDetail] = useState<Delivery | null>(null);
  const [pending, setPending] = useState<{ id: string; next: DeliveryStatus } | null>(null);
  const [feedback, setFeedback] = useState("");

  const mine = useMemo(() => items.filter((d) => d.sellerId === currentUser.id), [items]);
  const stats = useMemo(() => ({
    total: mine.length,
    toPrepare: mine.filter((d) => d.status === "NOT_STARTED" || d.status === "READY_FOR_PICKUP").length,
    inProgress: mine.filter((d) => ["PICKED_UP", "IN_TRANSIT", "OUT_FOR_DELIVERY"].includes(d.status)).length,
    delivered: mine.filter((d) => d.status === "DELIVERED").length,
  }), [mine]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mine.filter((d) => {
      if (statusFilter !== "all" && d.status !== statusFilter) return false;
      if (!q) return true;
      const order = getOrder(d.orderId);
      return [d.trackingNumber, order?.orderNumber ?? ""].some((v) => v.toLowerCase().includes(q));
    });
  }, [mine, query, statusFilter]);

  function openDetail(d: Delivery) { setDetail(d); setFeedback(""); }
  function requestUpdate(id: string, next: DeliveryStatus) { setPending({ id, next }); }
  function confirmUpdate() {
    if (!pending) return;
    setItems((prev) => prev.map((d) => {
      if (d.id !== pending.id) return d;
      const updated = applyDeliveryStatusUpdate(d, pending.next, d.deliveryAddress);
      if (!updated) { setFeedback(dt.detail.invalidTransition); return d; }
      setDetail(updated);
      setFeedback(dt.detail.updated);
      return updated;
    }));
    setPending(null);
  }

  function actionLabel(next: DeliveryStatus): string {
    const a = dt.actions;
    switch (next) {
      case "READY_FOR_PICKUP": return a.preparePickup;
      case "PICKED_UP": return a.markPickedUp;
      case "IN_TRANSIT": return a.markInTransit;
      case "OUT_FOR_DELIVERY": return a.markOutForDelivery;
      case "DELIVERED": return a.markDelivered;
      case "DELIVERY_FAILED": return a.markFailed;
      case "RETURNED": return a.markReturned;
      default: return next;
    }
  }

  const statCards = [
    { label: dt.stats.total, value: stats.total, icon: ClipboardList },
    { label: dt.stats.toPrepare, value: stats.toPrepare, icon: Clock3 },
    { label: dt.stats.inProgress, value: stats.inProgress, icon: Truck },
    { label: dt.stats.delivered, value: stats.delivered, icon: PackageCheck },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">{dt.title}</h1>
        <p className="mt-1 text-sm text-text-muted">{dt.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statCards.map((c) => { const Icon = c.icon; return (
          <div key={c.label} className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between gap-2"><p className="text-xs font-medium text-text-muted">{c.label}</p><Icon size={16} className="text-primary" aria-hidden="true" /></div>
            <p className="mt-2 text-2xl font-semibold text-text">{c.value}</p>
          </div>
        ); })}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5 grid gap-3 sm:grid-cols-[1fr_220px_auto]">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={dt.searchPlaceholder} className="h-10 w-full rounded-xl border border-border bg-bg ps-9 pe-3 text-sm text-text outline-none focus:border-primary/40" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | DeliveryStatus)} className="h-10 rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary/40">
          <option value="all">{dt.filters.allStatuses}</option>
          {DELIVERY_STATUSES.map((s) => <option key={s} value={s}>{dts.status[s]}</option>)}
        </select>
        <Button type="button" variant="secondary" onClick={() => { setQuery(""); setStatusFilter("all"); }}><RotateCcw size={15} aria-hidden="true" />{t.dashboard.orders.filters.reset}</Button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-base font-medium text-text">{dt.empty.title}</p>
          <p className="mt-2 text-sm text-text-muted">{dt.empty.body}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-surface-alt text-xs uppercase tracking-wide text-text-muted"><tr>
                <th className="px-4 py-3 font-medium">{dt.list.tracking}</th>
                <th className="px-4 py-3 font-medium">{dt.list.order}</th>
                <th className="px-4 py-3 font-medium">{dt.list.buyer}</th>
                <th className="px-4 py-3 font-medium">{dt.list.method}</th>
                <th className="px-4 py-3 font-medium">{dt.list.status}</th>
                <th className="px-4 py-3 font-medium">{dt.list.eta}</th>
                <th className="px-4 py-3 font-medium text-right">{dt.list.actions}</th>
              </tr></thead>
              <tbody className="divide-y divide-border">
                {filtered.map((d) => {
                  const order = getOrder(d.orderId);
                  const buyer = users.find((u) => u.id === d.buyerId);
                  return (
                    <tr key={d.id}>
                      <td className="px-4 py-4 font-medium text-text">{d.trackingNumber}</td>
                      <td className="px-4 py-4 text-text-muted">{order?.orderNumber ?? d.orderId}</td>
                      <td className="px-4 py-4 text-text-muted">{buyer?.name ?? d.buyerId}</td>
                      <td className="px-4 py-4 text-text-muted">{dts.method[d.deliveryMethod]}</td>
                      <td className="px-4 py-4"><Badge tone={deliveryStatusTone(d.status)}>{dts.status[d.status]}</Badge></td>
                      <td className="px-4 py-4 text-text-muted">{formatDate(d.estimatedDeliveryDate, locale)}</td>
                      <td className="px-4 py-4 text-right"><Button variant="secondary" size="sm" onClick={() => openDetail(d)}><Eye size={14} aria-hidden="true" />{dt.list.view}</Button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" onClick={() => setDetail(null)} />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-border bg-surface p-6 shadow-xl max-h-[90vh] overflow-auto" role="dialog" aria-modal="true">
            <h2 className="font-display text-xl font-semibold text-text">{dt.detail.title}</h2>
            <p className="text-sm text-text-muted mt-1">{detail.trackingNumber} · {getOrder(detail.orderId)?.orderNumber}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
              <div><p className="text-text-muted">{dts.list.status}</p><Badge tone={deliveryStatusTone(detail.status)}>{dts.status[detail.status]}</Badge></div>
              <div><p className="text-text-muted">{dts.list.method}</p><p className="text-text">{dts.method[detail.deliveryMethod]}</p></div>
              <div><p className="text-text-muted">{dts.detail.destination}</p><p className="text-text">{detail.deliveryAddress}</p></div>
              <div><p className="text-text-muted">{dts.detail.shippingFee}</p><p className="text-text">{formatDJF(detail.shippingFee)}</p></div>
            </div>

            {detail.deliveryMethod === "SELF_ARRANGED" && (
              <div className="mt-4 rounded-xl border border-border bg-surface-alt p-4">
                <p className="text-sm font-medium text-text">{dt.detail.handoffInfo}</p>
                <p className="text-sm text-text-muted mt-1">{dt.detail.handoffNote}</p>
                <p className="text-sm text-text mt-2">{dts.detail.pickup}: {detail.pickupAddress}</p>
              </div>
            )}

            <div className="mt-4 rounded-xl bg-surface-alt p-4 space-y-3">
              <p className="text-sm font-medium text-text">{dt.detail.updateStatus}</p>
              <div className="flex flex-wrap gap-2">
                {getAllowedDeliveryTransitions(detail.status, detail.deliveryMethod).map((next) => (
                  <Button key={next} variant="secondary" size="sm" onClick={() => requestUpdate(detail.id, next)}>{actionLabel(next)}</Button>
                ))}
                {getAllowedDeliveryTransitions(detail.status, detail.deliveryMethod).length === 0 && <p className="text-sm text-text-muted">{dts.detail.notAvailable}</p>}
              </div>
              {feedback && <p className="text-xs text-primary" aria-live="polite">{feedback}</p>}
            </div>

            <div className="mt-6 flex justify-end"><Button variant="secondary" onClick={() => setDetail(null)}>{t.dashboard.common.close}</Button></div>
          </div>
        </div>
      )}

      {pending && (
        <DashboardConfirmDialog
          title={dt.detail.confirmTitle}
          body={dt.detail.confirmBody}
          confirmLabel={dt.detail.confirm}
          cancelLabel={dt.detail.cancel}
          onConfirm={confirmUpdate}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  );
}
