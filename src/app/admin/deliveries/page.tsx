"use client";

import { useMemo, useState } from "react";
import { Search, Eye } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { couriers, deliveries as initialDeliveries, orders, users } from "@/data/mock";
import { DELIVERY_STATUSES, applyDeliveryStatusUpdate, deliveryStatusTone, getAllowedDeliveryTransitions } from "@/lib/delivery";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import type { Delivery, DeliveryMethod, DeliveryStatus } from "@/types";

export default function AdminDeliveriesPage() {
  const { t, locale } = useI18n();
  const ad = t.admin.deliveries;
  const dt = t.dashboard.deliveries;
  const [items, setItems] = useState<Delivery[]>(initialDeliveries);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | DeliveryStatus>("all");
  const [methodFilter, setMethodFilter] = useState<"all" | DeliveryMethod>("all");
  const [detail, setDetail] = useState<Delivery | null>(null);
  const [pending, setPending] = useState<{ id: string; next: DeliveryStatus } | null>(null);
  const [feedback, setFeedback] = useState("");

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items.filter((d) => {
      if (statusFilter !== "all" && d.status !== statusFilter) return false;
      if (methodFilter !== "all" && d.deliveryMethod !== methodFilter) return false;
      if (!query) return true;
      const order = orders.find((o) => o.id === d.orderId);
      const buyer = users.find((u) => u.id === d.buyerId)?.name ?? "";
      const seller = users.find((u) => u.id === d.sellerId)?.name ?? "";
      return [d.trackingNumber, order?.orderNumber ?? "", buyer, seller, d.courierName ?? ""].some((v) => v.toLowerCase().includes(query));
    });
  }, [items, q, statusFilter, methodFilter]);

  function openDetail(d: Delivery) { setDetail(d); setFeedback(""); }

  function assignCourier(deliveryId: string, courierId: string) {
    const courier = couriers.find((c) => c.id === courierId);
    setItems((prev) => prev.map((d) => {
      if (d.id !== deliveryId) return d;
      const updated: Delivery = {
        ...d,
        courierName: courier?.name ?? d.courierName,
        courierPhone: courier?.phone ?? d.courierPhone,
        deliveryMethod: "PARTNER_COURIER",
        updatedAt: new Date().toISOString(),
      };
      setDetail(updated);
      setFeedback(ad.detail.updated);
      return updated;
    }));
  }

  function requestStatus(id: string, next: DeliveryStatus) { setPending({ id, next }); }
  function confirmStatus() {
    if (!pending) return;
    setItems((prev) => prev.map((d) => {
      if (d.id !== pending.id) return d;
      const updated = applyDeliveryStatusUpdate(d, pending.next, d.deliveryAddress);
      if (!updated) { setFeedback(t.dashboard.sellerDeliveries.detail.invalidTransition); return d; }
      setDetail(updated);
      setFeedback(ad.detail.updated);
      return updated;
    }));
    setPending(null);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">{ad.title}</h1>
        <p className="text-sm text-text-muted">{ad.subtitle}</p>
        <p className="mt-1 text-xs text-accent">{t.admin.orders.noRealPayments}</p>
      </div>

      <div className="card-base p-4 grid gap-3 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ad.searchPlaceholder} className="w-full rounded-xl border border-border bg-surface ps-9 pe-3 py-2.5 text-sm" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | DeliveryStatus)} className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm">
          <option value="all">{ad.filters.allStatuses}</option>
          {DELIVERY_STATUSES.map((s) => <option key={s} value={s}>{ad.status[s]}</option>)}
        </select>
        <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value as "all" | DeliveryMethod)} className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm">
          <option value="all">{ad.filters.allMethods}</option>
          <option value="SELF_ARRANGED">{ad.method.SELF_ARRANGED}</option>
          <option value="PARTNER_COURIER">{ad.method.PARTNER_COURIER}</option>
        </select>
      </div>

      <div className="card-base overflow-x-auto">
        <table className="w-full min-w-[1100px] text-sm">
          <thead className="bg-surface-alt text-text-muted"><tr>
            {(["tracking","order","buyer","seller","method","courier","fee","status","date","actions"] as const).map((k) => (
              <th key={k} className={`${k === "actions" ? "text-end" : "text-start"} px-4 py-3 font-medium`}>{ad.columns[k]}</th>
            ))}
          </tr></thead>
          <tbody>
            {filtered.map((d) => {
              const order = orders.find((o) => o.id === d.orderId);
              const buyer = users.find((u) => u.id === d.buyerId)?.name ?? d.buyerId;
              const seller = users.find((u) => u.id === d.sellerId)?.name ?? d.sellerId;
              return (
                <tr key={d.id} className="border-t border-border/60">
                  <td className="px-4 py-3 font-medium text-text">{d.trackingNumber}</td>
                  <td className="px-4 py-3 text-text-muted">{order?.orderNumber ?? d.orderId}</td>
                  <td className="px-4 py-3 text-text-muted">{buyer}</td>
                  <td className="px-4 py-3 text-text-muted">{seller}</td>
                  <td className="px-4 py-3 text-text-muted">{ad.method[d.deliveryMethod]}</td>
                  <td className="px-4 py-3 text-text-muted">{d.courierName ?? "—"}</td>
                  <td className="px-4 py-3 text-text-muted">{formatDJF(d.shippingFee)}</td>
                  <td className="px-4 py-3"><Badge tone={deliveryStatusTone(d.status)}>{ad.status[d.status]}</Badge></td>
                  <td className="px-4 py-3 text-text-muted">{formatDate(d.createdAt, locale)}</td>
                  <td className="px-4 py-3 text-end"><Button variant="secondary" size="sm" onClick={() => openDetail(d)}><Eye size={14} aria-hidden="true" />{t.admin.common.view}</Button></td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={10} className="px-4 py-8 text-center text-text-muted">{t.admin.common.noResults}</td></tr>}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" onClick={() => setDetail(null)} />
          <div className="relative z-10 w-full max-w-3xl rounded-2xl border border-border bg-surface p-6 shadow-xl max-h-[90vh] overflow-auto" role="dialog" aria-modal="true">
            <h2 className="font-display text-xl font-semibold text-text">{ad.detail.title}</h2>
            <p className="text-sm text-text-muted mt-1">{detail.trackingNumber} · {orders.find((o) => o.id === detail.orderId)?.orderNumber}</p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
              <div><p className="text-text-muted">{ad.columns.status}</p><Badge tone={deliveryStatusTone(detail.status)}>{ad.status[detail.status]}</Badge></div>
              <div><p className="text-text-muted">{ad.columns.method}</p><p className="text-text">{ad.method[detail.deliveryMethod]}</p></div>
              <div><p className="text-text-muted">{ad.columns.buyer}</p><p className="text-text">{users.find((u) => u.id === detail.buyerId)?.name ?? detail.buyerId}</p></div>
              <div><p className="text-text-muted">{ad.columns.seller}</p><p className="text-text">{users.find((u) => u.id === detail.sellerId)?.name ?? detail.sellerId}</p></div>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-surface-alt p-4 space-y-3">
                <p className="text-sm font-medium text-text">{ad.detail.assignCourier}</p>
                <select defaultValue="" onChange={(e) => { if (e.target.value) assignCourier(detail.id, e.target.value); }} className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm">
                  <option value="">{ad.detail.selectCourier}</option>
                  {couriers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.serviceArea} ({c.status})</option>)}
                </select>
                <p className="text-xs text-text-muted">{detail.courierName ? `${detail.courierName}${detail.courierPhone ? ` · ${detail.courierPhone}` : ""}` : dt.detail.noCourier}</p>
              </div>
              <div className="rounded-xl bg-surface-alt p-4 space-y-3">
                <p className="text-sm font-medium text-text">{ad.detail.updateStatus}</p>
                <div className="flex flex-wrap gap-2">
                  {getAllowedDeliveryTransitions(detail.status, detail.deliveryMethod).map((next) => (
                    <Button key={next} variant="secondary" size="sm" onClick={() => requestStatus(detail.id, next)}>{ad.status[next]}</Button>
                  ))}
                  {getAllowedDeliveryTransitions(detail.status, detail.deliveryMethod).length === 0 && <p className="text-sm text-text-muted">{dt.detail.notAvailable}</p>}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-border p-4">
              <p className="text-sm font-medium text-text">{ad.detail.trackingHistory}</p>
              <div className="mt-3 space-y-3">
                {detail.trackingEvents.length === 0 ? <p className="text-sm text-text-muted">{ad.detail.noEvents}</p> : detail.trackingEvents.map((ev) => (
                  <div key={ev.id} className="flex gap-3 text-sm">
                    <div className="mt-1 h-2 w-2 rounded-full bg-primary shrink-0" />
                    <div>
                      <p className="text-text font-medium">{ad.status[ev.status]} <span className="text-text-muted font-normal">· {formatDate(ev.createdAt, locale)}</span></p>
                      <p className="text-text-muted">{ev.description[locale] ?? ev.description.fr}{ev.location ? ` — ${ev.location}` : ""}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {feedback && <p className="mt-3 text-xs text-primary" aria-live="polite">{feedback}</p>}
            <div className="mt-6 flex justify-end"><Button variant="secondary" onClick={() => setDetail(null)}>{t.admin.common.close}</Button></div>
          </div>
        </div>
      )}

      {pending && (
        <DashboardConfirmDialog
          title={t.dashboard.sellerDeliveries.detail.confirmTitle}
          body={t.dashboard.sellerDeliveries.detail.confirmBody}
          confirmLabel={t.dashboard.sellerDeliveries.detail.confirm}
          cancelLabel={t.dashboard.sellerDeliveries.detail.cancel}
          onConfirm={confirmStatus}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  );
}
