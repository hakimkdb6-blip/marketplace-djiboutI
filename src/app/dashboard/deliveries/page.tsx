"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Truck, PackageCheck, Clock3, AlertTriangle, Eye, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { currentUser, deliveries as initialDeliveries, orders } from "@/data/mock";
import { DELIVERY_STATUSES, deliveryStatusTone, isDeliveryActive } from "@/lib/delivery";
import type { Delivery, DeliveryStatus } from "@/types";

function getOrder(orderId: string) {
  return orders.find((o) => o.id === orderId);
}

export default function DashboardDeliveriesPage() {
  const { t, locale } = useI18n();
  const dt = t.dashboard.deliveries;
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | DeliveryStatus>("all");
  const [items] = useState<Delivery[]>(initialDeliveries);

  const mine = useMemo(() => items.filter((d) => d.buyerId === currentUser.id || d.sellerId === currentUser.id), [items]);

  const stats = useMemo(() => ({
    total: mine.length,
    active: mine.filter((d) => isDeliveryActive(d.status)).length,
    delivered: mine.filter((d) => d.status === "DELIVERED").length,
    failed: mine.filter((d) => d.status === "DELIVERY_FAILED").length,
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

  const statCards = [
    { label: dt.stats.total, value: stats.total, icon: Truck },
    { label: dt.stats.active, value: stats.active, icon: Clock3 },
    { label: dt.stats.delivered, value: stats.delivered, icon: PackageCheck },
    { label: dt.stats.failed, value: stats.failed, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">{dt.title}</h1>
        <p className="mt-1 text-sm text-text-muted">{dt.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between gap-2"><p className="text-xs font-medium text-text-muted">{c.label}</p><Icon size={16} className="text-primary" aria-hidden="true" /></div>
              <p className="mt-2 text-2xl font-semibold text-text">{c.value}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_220px_auto]">
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={dt.searchPlaceholder} className="h-10 w-full rounded-xl border border-border bg-bg ps-9 pe-3 text-sm text-text outline-none focus:border-primary/40" aria-label={dt.searchPlaceholder} />
          </div>
          <label className="flex flex-col gap-1 text-xs font-medium text-text-muted">
            <span>{dt.filters.status}</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | DeliveryStatus)} className="h-10 rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary/40">
              <option value="all">{dt.filters.allStatuses}</option>
              {DELIVERY_STATUSES.map((s) => <option key={s} value={s}>{dt.status[s]}</option>)}
            </select>
          </label>
          <div className="flex items-end">
            <Button type="button" variant="secondary" className="w-full" onClick={() => { setQuery(""); setStatusFilter("all"); }}><RotateCcw size={15} aria-hidden="true" />{t.dashboard.orders.filters.reset}</Button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-base font-medium text-text">{dt.empty.title}</p>
          <p className="mt-2 text-sm text-text-muted">{dt.empty.body}</p>
          <Link href="/dashboard/orders" className="mt-5 inline-flex"><Button variant="secondary">{dt.empty.browse}</Button></Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-surface-alt text-xs uppercase tracking-wide text-text-muted"><tr>
                <th className="px-4 py-3 font-medium">{dt.list.product}</th>
                <th className="px-4 py-3 font-medium">{dt.list.order}</th>
                <th className="px-4 py-3 font-medium">{dt.list.method}</th>
                <th className="px-4 py-3 font-medium">{dt.list.destination}</th>
                <th className="px-4 py-3 font-medium">{dt.list.eta}</th>
                <th className="px-4 py-3 font-medium">{dt.list.status}</th>
                <th className="px-4 py-3 font-medium text-right">{dt.list.view}</th>
              </tr></thead>
              <tbody className="divide-y divide-border">
                {filtered.map((d) => {
                  const order = getOrder(d.orderId);
                  const item = order?.items[0];
                  return (
                    <tr key={d.id}>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                            {item && <Image src={item.image} alt={item.title[locale]} fill className="object-cover" sizes="48px" />}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-text">{item?.title[locale] ?? "—"}</p>
                            <p className="text-xs text-text-muted">{d.trackingNumber}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-text-muted">{order?.orderNumber ?? d.orderId}</td>
                      <td className="px-4 py-4 text-text-muted">{dt.method[d.deliveryMethod]}</td>
                      <td className="px-4 py-4 text-text-muted max-w-[200px] truncate">{d.deliveryAddress}</td>
                      <td className="px-4 py-4 text-text-muted">{formatDate(d.estimatedDeliveryDate, locale)}</td>
                      <td className="px-4 py-4"><Badge tone={deliveryStatusTone(d.status)}>{dt.status[d.status]}</Badge></td>
                      <td className="px-4 py-4 text-right"><Link href={`/dashboard/deliveries/${d.id}`} className="inline-flex"><Button variant="secondary" size="sm"><Eye size={14} aria-hidden="true" />{dt.list.view}</Button></Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="divide-y divide-border md:hidden">
            {filtered.map((d) => {
              const order = getOrder(d.orderId);
              const item = order?.items[0];
              return (
                <div key={d.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-alt">{item && <Image src={item.image} alt={item.title[locale]} fill className="object-cover" sizes="56px" />}</div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-text">{item?.title[locale] ?? "—"}</p>
                        <p className="text-xs text-text-muted">{order?.orderNumber ?? d.orderId} · {d.trackingNumber}</p>
                      </div>
                    </div>
                    <Badge tone={deliveryStatusTone(d.status)}>{dt.status[d.status]}</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-text-muted">
                    <p><span className="block">{dt.list.method}</span><span className="text-text">{dt.method[d.deliveryMethod]}</span></p>
                    <p><span className="block">{dt.list.eta}</span><span className="text-text">{formatDate(d.estimatedDeliveryDate, locale)}</span></p>
                    <p className="col-span-2"><span className="block">{dt.list.destination}</span><span className="text-text">{d.deliveryAddress}</span></p>
                  </div>
                  <Link href={`/dashboard/deliveries/${d.id}`} className="inline-flex"><Button variant="secondary" size="sm"><Eye size={14} aria-hidden="true" />{dt.list.view}</Button></Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
