"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Package,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  Heart,
  ArrowUpRight,
  Pencil,
  Eye,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { categories, currentUser, dashboardActivities, dashboardExchanges, dashboardFavoriteIds, dashboardUserProducts } from "@/data/mock";
import { ExchangeStatusBadge } from "@/components/exchange/ExchangeStatusBadge";
import type { Product, ProductListingStatus } from "@/types";

function productStatusTone(status?: ProductListingStatus): "success" | "accent" | "muted" | "default" {
  switch (status) {
    case "active":
      return "success";
    case "pending":
      return "accent";
    case "sold":
      return "muted";
    case "inactive":
    default:
      return "default";
  }
}

function ProductStatusBadge({ status }: { status?: ProductListingStatus }) {
  const { t } = useI18n();
  const s = status ?? "active";
  return <Badge tone={productStatusTone(s)}>{t.dashboard.products.status[s]}</Badge>;
}

function listingLabel(type: Product["listingType"], t: ReturnType<typeof useI18n>["t"]) {
  return ({ sale: t.product.sale, exchange: t.product.exchange, both: t.product.both } as const)[type];
}

export default function DashboardOverviewPage() {
  const { t, locale } = useI18n();

  const stats = [
    { label: t.dashboard.overview.stats.total, value: dashboardUserProducts.length, icon: Package },
    { label: t.dashboard.overview.stats.active, value: dashboardUserProducts.filter((p) => (p.status ?? "active") === "active").length, icon: ShoppingBag },
    { label: t.dashboard.overview.stats.pendingExchanges, value: dashboardExchanges.filter((e) => e.status === "pending").length, icon: Clock3 },
    { label: t.dashboard.overview.stats.completedExchanges, value: dashboardExchanges.filter((e) => e.status === "completed").length, icon: CheckCircle2 },
    { label: t.dashboard.overview.stats.favorites, value: dashboardFavoriteIds.length, icon: Heart },
  ];

  const recentProducts = [...dashboardUserProducts]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 3);
  const recentExchanges = [...dashboardExchanges]
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 3);
  const recentActivities = [...dashboardActivities]
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <section className="card-base overflow-hidden p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img src={currentUser.avatar} alt={currentUser.name} className="h-16 w-16 rounded-2xl object-cover ring-1 ring-border" />
            <div>
              <p className="text-sm font-medium text-primary">{t.dashboard.overview.eyebrow}</p>
              <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
                {t.dashboard.overview.title.replace("{name}", currentUser.name.split(" ")[0])}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-text-muted">{t.dashboard.overview.subtitle}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href="/sell">
              <Button type="button">{t.dashboard.products.create}</Button>
            </Link>
            <Link href="/marketplace">
              <Button type="button" variant="secondary">{t.nav.marketplace}</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card-base p-5">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-text-muted">{stat.label}</p>
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <Icon size={18} aria-hidden="true" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-semibold text-text">{stat.value}</p>
            </div>
          );
        })}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="card-base p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-text">{t.dashboard.overview.recentProducts}</h2>
            <Link href="/dashboard/products" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-hover">
              {t.dashboard.overview.viewAll} <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentProducts.length === 0 ? (
              <p className="rounded-xl bg-surface-alt p-4 text-sm text-text-muted">{t.dashboard.overview.noProducts}</p>
            ) : (
              recentProducts.map((product) => {
                const category = categories.find((c) => c.id === product.categoryId)?.name[locale] ?? "-";
                return (
                  <div key={product.id} className="flex flex-col gap-4 rounded-xl border border-border p-4 sm:flex-row sm:items-center">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                      <Image src={product.images[0]} alt={product.title[locale]} fill className="object-cover" sizes="80px" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-medium text-text">{product.title[locale]}</p>
                        <ProductStatusBadge status={product.status} />
                      </div>
                      <p className="mt-1 text-xs text-text-muted">{category} · {listingLabel(product.listingType, t)}</p>
                      <p className="mt-2 text-sm font-semibold text-primary">
                        {product.listingType === "exchange"
                          ? formatDJF(product.exchangeValueDJF ?? product.priceDJF)
                          : formatDJF(product.priceDJF)}
                        {product.listingType === "exchange" && <span className="ms-1 text-xs font-normal text-text-muted">({t.product.exchange})</span>}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/products/${product.slug}`} className="inline-flex h-9 items-center gap-1 rounded-full border border-border px-3 text-xs font-medium text-text-muted hover:bg-surface-alt hover:text-text">
                        <Eye size={14} aria-hidden="true" /> {t.dashboard.common.view}
                      </Link>
                      <Link href="/dashboard/products" className="inline-flex h-9 items-center gap-1 rounded-full border border-border px-3 text-xs font-medium text-text-muted hover:bg-surface-alt hover:text-text">
                        <Pencil size={14} aria-hidden="true" /> {t.dashboard.common.edit}
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="card-base p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-text">{t.dashboard.overview.recentExchanges}</h2>
            <Link href="/dashboard/exchanges" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-hover">
              {t.dashboard.overview.viewAll} <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentExchanges.length === 0 ? (
              <p className="rounded-xl bg-surface-alt p-4 text-sm text-text-muted">{t.dashboard.overview.noExchanges}</p>
            ) : (
              recentExchanges.map((ex) => (
                <div key={ex.id} className="rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-text">{ex.otherUser.name}</p>
                    <ExchangeStatusBadge status={ex.status} />
                  </div>
                  <p className="mt-2 text-xs leading-5 text-text-muted">
                    <span className="font-medium text-text">{ex.requestedProduct.title[locale]}</span>
                    <span className="mx-1">↔</span>
                    <span className="font-medium text-text">{ex.offeredProduct.title[locale]}</span>
                  </p>
                  <p className="mt-2 text-xs text-text-soft">{formatDate(ex.date, locale)}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <section className="card-base p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-text">{t.dashboard.overview.recentActivity}</h2>
        <div className="mt-4">
          {recentActivities.length === 0 ? (
            <p className="rounded-xl bg-surface-alt p-4 text-sm text-text-muted">{t.dashboard.overview.noActivity}</p>
          ) : (
            <ol className="space-y-0">
              {recentActivities.map((activity, idx) => (
                <li key={activity.id} className="relative flex gap-4 pb-5 last:pb-0">
                  {idx !== recentActivities.length - 1 && (
                    <span className="absolute start-[11px] top-6 h-[calc(100%-0.75rem)] w-px bg-border" aria-hidden="true" />
                  )}
                  <span className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary ring-4 ring-surface">
                    <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="text-sm font-medium text-text">{t.dashboard.activity[activity.type]}</p>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {formatDate(activity.date, locale)}
                      {activity.actorName ? ` · ${activity.actorName}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </div>
  );
}
