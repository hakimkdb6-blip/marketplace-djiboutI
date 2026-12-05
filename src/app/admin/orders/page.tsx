"use client";

import { useMemo, useState } from "react";
import { Search, Eye } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { orders as initialOrders, users, getDeliveryByOrderId } from "@/data/mock";
import { deliveryStatusTone } from "@/lib/delivery";
import type { Order, OrderStatus, OrderPaymentStatus } from "@/types";

export default function AdminOrdersPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<Order[]>(initialOrders);
  const [q, setQ] = useState("");
  const [payment, setPayment] = useState<"all" | OrderPaymentStatus>("all");
  const [delivery, setDelivery] = useState<"all" | OrderStatus>("all");
  const [detail, setDetail] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items.filter((o) => {
      const buyer = users.find((u) => u.id === o.buyerId)?.name ?? "";
      const seller = users.find((u) => u.id === o.sellerId)?.name ?? "";
      const product = o.items[0]?.title?.[locale] ?? o.items[0]?.title?.fr ?? "";
      if (payment !== "all" && o.paymentStatus !== payment) return false;
      if (delivery !== "all" && o.status !== delivery) return false;
      if (!query) return true;
      return [o.orderNumber, product, buyer, seller].some((v) => v.toLowerCase().includes(query));
    });
  }, [items, q, payment, delivery, locale]);

  function updateOrder(id: string, patch: Partial<Order>) {
    setItems((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
    setDetail((d) => (d?.id === id ? { ...d, ...patch } : d));
  }

  const paymentStatuses: OrderPaymentStatus[] = ["PENDING", "PAID", "FAILED", "REFUNDED"];
  const deliveryStatuses: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">{t.admin.orders.title}</h1>
        <p className="text-sm text-text-muted">{t.admin.orders.subtitle}</p>
        <p className="mt-1 text-xs text-accent">{t.admin.orders.noRealPayments}</p>
      </div>

      <div className="card-base p-4 grid gap-3 md:grid-cols-3">
        <div className="relative">
          <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.admin.orders.searchPlaceholder} className="w-full rounded-xl border border-border bg-surface ps-9 pe-3 py-2.5 text-sm" />
        </div>
        <select value={payment} onChange={(e) => setPayment(e.target.value as "all" | OrderPaymentStatus)} className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm">
          <option value="all">{t.admin.orders.filters.allPayment}</option>
          {paymentStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={delivery} onChange={(e) => setDelivery(e.target.value as "all" | OrderStatus)} className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm">
          <option value="all">{t.admin.orders.filters.allDelivery}</option>
          {deliveryStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="card-base overflow-x-auto">
        <table className="w-full min-w-[1050px] text-sm">
          <thead className="bg-surface-alt text-text-muted"><tr>
            {(["reference","product","buyer","seller","total","payment","delivery","date","actions"] as const).map((k) => (
              <th key={k} className={`${k==="actions"?"text-end":"text-start"} px-4 py-3 font-medium`}>{t.admin.orders.columns[k]}</th>
            ))}
          </tr></thead>
          <tbody>
            {filtered.map((o) => {
              const buyer = users.find((u) => u.id === o.buyerId)?.name ?? o.buyerId;
              const seller = users.find((u) => u.id === o.sellerId)?.name ?? o.sellerId;
              return (
                <tr key={o.id} className="border-t border-border/60">
                  <td className="px-4 py-3 font-medium text-text">{o.orderNumber}</td>
                  <td className="px-4 py-3 text-text-muted max-w-[200px] truncate">{o.items[0]?.title?.[locale] ?? o.items[0]?.title?.fr ?? "—"}</td>
                  <td className="px-4 py-3 text-text-muted">{buyer}</td>
                  <td className="px-4 py-3 text-text-muted">{seller}</td>
                  <td className="px-4 py-3 text-text-muted">{formatDJF(o.totalDJF)}</td>
                  <td className="px-4 py-3"><Badge tone={o.paymentStatus === "PAID" ? "success" : o.paymentStatus === "PENDING" ? "accent" : "muted"}>{o.paymentStatus}</Badge></td>
                  <td className="px-4 py-3"><Badge tone={o.status === "DELIVERED" ? "success" : o.status === "CANCELLED" ? "muted" : "accent"}>{o.status}</Badge></td>
                  <td className="px-4 py-3 text-text-muted">{formatDate(o.createdAt, locale)}</td>
                  <td className="px-4 py-3 text-end"><Button variant="secondary" size="sm" onClick={() => setDetail(o)}><Eye size={14} aria-hidden="true" />{t.admin.common.view}</Button></td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-8 text-center text-text-muted">{t.admin.common.noResults}</td></tr>}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" onClick={() => setDetail(null)} />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-border bg-surface p-6 shadow-xl max-h-[90vh] overflow-auto" role="dialog" aria-modal="true">
            <h2 className="font-display text-xl font-semibold text-text">{t.admin.orders.detailsTitle}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
              <div><p className="text-text-muted">{t.admin.orders.columns.reference}</p><p className="text-text font-medium">{detail.orderNumber}</p></div>
              <div><p className="text-text-muted">{t.admin.orders.columns.total}</p><p className="text-text font-medium">{formatDJF(detail.totalDJF)}</p></div>
              <div><p className="text-text-muted">{t.admin.orders.columns.buyer}</p><p className="text-text">{users.find(u=>u.id===detail.buyerId)?.name ?? detail.buyerId}</p></div>
              <div><p className="text-text-muted">{t.admin.orders.columns.seller}</p><p className="text-text">{users.find(u=>u.id===detail.sellerId)?.name ?? detail.sellerId}</p></div>
              {(() => { const d = getDeliveryByOrderId(detail.id); return d ? <div><p className="text-text-muted">{t.dashboard.deliveries.detail.currentStatus}</p><Badge tone={deliveryStatusTone(d.status)}>{t.dashboard.deliveries.status[d.status]}</Badge></div> : null; })()}
              {(() => { const d = getDeliveryByOrderId(detail.id); return d ? <div><p className="text-text-muted">{t.dashboard.deliveries.detail.trackingNumber}</p><p className="text-text">{d.trackingNumber}</p></div> : null; })()}
            </div>
            <div className="mt-4 rounded-xl bg-surface-alt p-4 space-y-3">
              <p className="text-sm font-medium text-text">{t.admin.orders.simulateStatus}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-sm">
                  <span className="text-text-muted block mb-1">{t.admin.orders.updatePayment}</span>
                  <select value={detail.paymentStatus} onChange={(e) => updateOrder(detail.id, { paymentStatus: e.target.value as OrderPaymentStatus })} className="w-full rounded-xl border border-border bg-surface px-3 py-2">
                    {paymentStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="text-sm">
                  <span className="text-text-muted block mb-1">{t.admin.orders.updateDelivery}</span>
                  <select value={detail.status} onChange={(e) => updateOrder(detail.id, { status: e.target.value as OrderStatus })} className="w-full rounded-xl border border-border bg-surface px-3 py-2">
                    {deliveryStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
              </div>
              <p className="text-xs text-text-muted">{t.admin.orders.updated}</p>
            </div>
            <div className="mt-6 flex justify-end"><Button variant="secondary" onClick={() => setDetail(null)}>{t.admin.common.close}</Button></div>
          </div>
        </div>
      )}
    </div>
  );
}
