"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, SlidersHorizontal, Eye, RotateCcw, ShoppingBag, PackageCheck, Clock3, Truck, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { currentUser, orders as initialOrders, users } from "@/data/mock";
import type { Order, OrderStatus } from "@/types";

type OrderType = "all" | "purchases" | "sales";
type SortOrder = "newest" | "oldest";

const ORDER_STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"];

function statusTone(status: OrderStatus): "default" | "primary" | "accent" | "success" | "muted" {
  switch (status) {
    case "DELIVERED":
      return "success";
    case "PENDING":
    case "PROCESSING":
      return "accent";
    case "CONFIRMED":
    case "SHIPPED":
      return "primary";
    case "CANCELLED":
    case "REFUNDED":
      return "muted";
    default:
      return "default";
  }
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useI18n();
  return <Badge tone={statusTone(status)}>{t.dashboard.orders.status[status]}</Badge>;
}

function getUserName(userId: string) {
  return users.find((u) => u.id === userId)?.name ?? userId;
}

function matchesSearch(order: Order, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  if (order.orderNumber.toLowerCase().includes(q)) return true;
  return order.items.some((item) =>
    Object.values(item.title).some((value) => value.toLowerCase().includes(q))
  );
}

function inDateRange(dateIso: string, from: string, to: string) {
  const time = new Date(dateIso).getTime();
  if (from) {
    const fromTime = new Date(`${from}T00:00:00`).getTime();
    if (time < fromTime) return false;
  }
  if (to) {
    const toTime = new Date(`${to}T23:59:59.999`).getTime();
    if (time > toTime) return false;
  }
  return true;
}

export default function DashboardOrdersPage() {
  const { t, locale } = useI18n();
  const [orders] = useState<Order[]>(() => initialOrders.map((o) => ({ ...o, items: o.items.map((i) => ({ ...i })) })));
  const [type, setType] = useState<OrderType>("all");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sort, setSort] = useState<SortOrder>("newest");

  const relevantOrders = useMemo(
    () => orders.filter((o) => o.buyerId === currentUser.id || o.sellerId === currentUser.id),
    [orders]
  );

  const stats = useMemo(() => {
    return {
      total: relevantOrders.length,
      pending: relevantOrders.filter((o) => o.status === "PENDING").length,
      processing: relevantOrders.filter((o) => o.status === "PROCESSING" || o.status === "CONFIRMED" || o.status === "SHIPPED").length,
      delivered: relevantOrders.filter((o) => o.status === "DELIVERED").length,
      cancelled: relevantOrders.filter((o) => o.status === "CANCELLED" || o.status === "REFUNDED").length,
    };
  }, [relevantOrders]);

  const filtered = useMemo(() => {
    const base = relevantOrders.filter((o) => {
      if (type === "purchases" && o.buyerId !== currentUser.id) return false;
      if (type === "sales" && o.sellerId !== currentUser.id) return false;
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!inDateRange(o.createdAt, dateFrom, dateTo)) return false;
      if (!matchesSearch(o, query)) return false;
      return true;
    });
    base.sort((a, b) => {
      const diff = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sort === "newest" ? -diff : diff;
    });
    return base;
  }, [relevantOrders, type, statusFilter, dateFrom, dateTo, query, sort]);

  function resetFilters() {
    setQuery("");
    setType("all");
    setStatusFilter("all");
    setDateFrom("");
    setDateTo("");
    setSort("newest");
  }

  const statCards = [
    { label: t.dashboard.orders.stats.total, value: stats.total, icon: ShoppingBag },
    { label: t.dashboard.orders.stats.pending, value: stats.pending, icon: Clock3 },
    { label: t.dashboard.orders.stats.processing, value: stats.processing, icon: Truck },
    { label: t.dashboard.orders.stats.delivered, value: stats.delivered, icon: PackageCheck },
    { label: t.dashboard.orders.stats.cancelled, value: stats.cancelled, icon: XCircle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text sm:text-3xl">{t.dashboard.orders.title}</h1>
          <p className="mt-1 text-sm text-text-muted">{t.dashboard.orders.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-text-muted">{card.label}</p>
                <Icon size={16} className="text-primary" aria-hidden="true" />
              </div>
              <p className="mt-2 text-2xl font-semibold text-text">{card.value}</p>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="inline-flex flex-wrap gap-2">
              {([
                { id: "all", label: t.dashboard.orders.types.all },
                { id: "purchases", label: t.dashboard.orders.types.purchases },
                { id: "sales", label: t.dashboard.orders.types.sales },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setType(tab.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    type === tab.id ? "bg-primary text-white" : "bg-surface-alt text-text-muted hover:text-text"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="relative w-full lg:max-w-xs">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.dashboard.orders.searchPlaceholder}
                className="h-10 w-full rounded-xl border border-border bg-bg pl-9 pr-3 text-sm text-text outline-none transition focus:border-primary/40"
                aria-label={t.dashboard.orders.searchPlaceholder}
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <label className="flex flex-col gap-1 text-xs font-medium text-text-muted">
              <span className="inline-flex items-center gap-1"><SlidersHorizontal size={14} aria-hidden="true" />{t.dashboard.orders.filters.status}</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | OrderStatus)}
                className="h-10 rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary/40"
              >
                <option value="all">{t.dashboard.orders.filters.allStatuses}</option>
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{t.dashboard.orders.status[s]}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-text-muted">
              <span>{t.dashboard.orders.filters.dateFrom}</span>
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-10 rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary/40" />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-text-muted">
              <span>{t.dashboard.orders.filters.dateTo}</span>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-10 rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary/40" />
            </label>

            <label className="flex flex-col gap-1 text-xs font-medium text-text-muted">
              <span>{t.dashboard.orders.filters.sort}</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortOrder)} className="h-10 rounded-xl border border-border bg-bg px-3 text-sm text-text outline-none focus:border-primary/40">
                <option value="newest">{t.dashboard.orders.filters.newest}</option>
                <option value="oldest">{t.dashboard.orders.filters.oldest}</option>
              </select>
            </label>

            <div className="flex items-end">
              <Button type="button" variant="secondary" className="w-full" onClick={resetFilters}>
                <RotateCcw size={15} aria-hidden="true" />
                {t.dashboard.orders.filters.reset}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-base font-medium text-text">{t.dashboard.orders.empty.title}</p>
          <p className="mt-2 text-sm text-text-muted">{t.dashboard.orders.empty.body}</p>
          <Link href="/marketplace" className="mt-5 inline-flex">
            <Button variant="secondary">{t.dashboard.orders.empty.browse}</Button>
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface">
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-surface-alt text-xs uppercase tracking-wide text-text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">{t.dashboard.orders.list.orderRef}</th>
                  <th className="px-4 py-3 font-medium">{t.dashboard.orders.detail.productInfo}</th>
                  <th className="px-4 py-3 font-medium">{t.dashboard.orders.list.date}</th>
                  <th className="px-4 py-3 font-medium">{t.dashboard.orders.roles.buyer}/{t.dashboard.orders.roles.seller}</th>
                  <th className="px-4 py-3 font-medium">{t.dashboard.orders.list.total}</th>
                  <th className="px-4 py-3 font-medium">{t.dashboard.orders.filters.status}</th>
                  <th className="px-4 py-3 font-medium text-right">{t.dashboard.orders.list.viewDetails}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((order) => {
                  const primary = order.items[0];
                  const role = order.buyerId === currentUser.id ? "buyer" : "seller";
                  const counterpartyId = role === "buyer" ? order.sellerId : order.buyerId;
                  const counterpartyLabel = role === "buyer" ? t.dashboard.orders.list.seller : t.dashboard.orders.list.buyer;
                  return (
                    <tr key={order.id} className="align-top">
                      <td className="px-4 py-4">
                        <p className="font-medium text-text">{order.orderNumber}</p>
                        <p className="mt-1 text-xs text-text-muted">{t.dashboard.orders.roles[role]}</p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex min-w-[220px] items-center gap-3">
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                            <Image src={primary.image} alt={primary.title[locale]} fill className="object-cover" sizes="56px" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-text">{primary.title[locale]}</p>
                            <p className="text-xs text-text-muted">
                              {t.dashboard.orders.list.quantity}: {primary.quantity}
                              {order.items.length > 1 ? ` · +${order.items.length - 1} ${t.dashboard.orders.list.items}` : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-text-muted">{formatDate(order.createdAt, locale)}</td>
                      <td className="px-4 py-4">
                        <p className="text-xs text-text-muted">{counterpartyLabel}</p>
                        <p className="font-medium text-text">{getUserName(counterpartyId)}</p>
                      </td>
                      <td className="px-4 py-4 font-medium text-text">{formatDJF(order.totalDJF)}</td>
                      <td className="px-4 py-4"><OrderStatusBadge status={order.status} /></td>
                      <td className="px-4 py-4 text-right">
                        <Link href={`/dashboard/orders/${order.id}`} className="inline-flex">
                          <Button variant="secondary" size="sm">
                            <Eye size={14} aria-hidden="true" />
                            {t.dashboard.orders.list.viewDetails}
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {filtered.map((order) => {
              const primary = order.items[0];
              const role = order.buyerId === currentUser.id ? "buyer" : "seller";
              const counterpartyId = role === "buyer" ? order.sellerId : order.buyerId;
              const counterpartyLabel = role === "buyer" ? t.dashboard.orders.list.seller : t.dashboard.orders.list.buyer;
              return (
                <div key={order.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-text">{order.orderNumber}</p>
                      <p className="text-xs text-text-muted">{formatDate(order.createdAt, locale)}</p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                      <Image src={primary.image} alt={primary.title[locale]} fill className="object-cover" sizes="64px" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-text">{primary.title[locale]}</p>
                      <p className="text-xs text-text-muted">{t.dashboard.orders.list.quantity}: {primary.quantity}{order.items.length > 1 ? ` · +${order.items.length - 1}` : ""}</p>
                      <p className="mt-1 text-xs text-text-muted">{counterpartyLabel}: <span className="text-text">{getUserName(counterpartyId)}</span></p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-text-muted">{t.dashboard.orders.roles[role]}</p>
                      <p className="font-semibold text-text">{formatDJF(order.totalDJF)}</p>
                    </div>
                    <Link href={`/dashboard/orders/${order.id}`} className="inline-flex">
                      <Button variant="secondary" size="sm">
                        <Eye size={14} aria-hidden="true" />
                        {t.dashboard.orders.list.viewDetails}
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
