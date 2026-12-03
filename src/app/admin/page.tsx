"use client";

import { useMemo } from "react";
import { Users, Package, ShoppingBag, ArrowLeftRight, Star, Flag, CheckCircle2, Clock3 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { useI18n } from "@/lib/i18n";
import { formatDJF, formatDate } from "@/lib/format";
import { users, products, orders, adminExchangeProposals, adminReports, reviews } from "@/data/mock";

function StatCard({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string | number }) {
  return (
    <div className="card-base p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-text-muted">{label}</p>
          <p className="mt-1 font-display text-2xl font-semibold text-text">{value}</p>
        </div>
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Icon size={18} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export default function AdminOverviewPage() {
  const { t, locale } = useI18n();

  const stats = useMemo(() => {
    const totalUsers = users.length;
    const activeUsers = users.filter((u) => u.status === "ACTIVE").length;
    const totalProducts = products.length;
    const pendingApprovals = products.filter((p) => p.status === "pending").length;
    const totalOrders = orders.length;
    const completedOrders = orders.filter((o) => o.status === "DELIVERED").length;
    const totalExchanges = adminExchangeProposals.length;
    const pendingExchangeProposals = adminExchangeProposals.filter((e) => e.status === "PENDING").length;
    const totalReviews = reviews.length;
    const pendingReports = adminReports.filter((r) => r.status === "OPEN" || r.status === "UNDER_REVIEW").length;

    // Mock revenue: ordinary purchase revenue is sum of completed/delivered ordinary order totals (NO exchange commission applied).
    const purchaseRevenue = orders
      .filter((o) => o.status === "DELIVERED" || o.status === "CONFIRMED" || o.status === "SHIPPED")
      .reduce((sum, o) => sum + o.totalDJF, 0);
    // Exchange commissions only from declared exchanges (5% per product, A+B), never on ordinary purchases.
    const exchangeCommissions = adminExchangeProposals
      .filter((e) => e.status !== "REJECTED" && e.status !== "CANCELLED")
      .reduce((sum, e) => sum + e.totalCommissionDJF, 0);

    return {
      totalUsers, activeUsers, totalProducts, pendingApprovals, totalOrders, completedOrders,
      totalExchanges, pendingExchangeProposals, totalReviews, pendingReports, purchaseRevenue, exchangeCommissions,
    };
  }, []);

  const recentRegistrations = [...users]
    .sort((a, b) => new Date(b.registeredAt ?? 0).getTime() - new Date(a.registeredAt ?? 0).getTime())
    .slice(0, 5);
  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
  const recentExchanges = [...adminExchangeProposals].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
  const recentReports = [...adminReports].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
  const recentProducts = [...products].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  const chartMax = Math.max(stats.totalUsers, stats.totalProducts, stats.totalOrders, stats.totalExchanges, 1);
  const chartItems = [
    { label: t.admin.overview.chart.users, value: stats.totalUsers },
    { label: t.admin.overview.chart.products, value: stats.totalProducts },
    { label: t.admin.overview.chart.orders, value: stats.totalOrders },
    { label: t.admin.overview.chart.exchanges, value: stats.totalExchanges },
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 flex-wrap">
          <h1 className="font-display text-2xl font-semibold text-text">{t.admin.overview.title}</h1>
          <Badge tone="accent">{t.admin.layout.mockBadge}</Badge>
        </div>
        <p className="mt-1 text-sm text-text-muted">{t.admin.overview.subtitle}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={Users} label={t.admin.overview.stats.totalUsers} value={stats.totalUsers} />
        <StatCard icon={CheckCircle2} label={t.admin.overview.stats.activeUsers} value={stats.activeUsers} />
        <StatCard icon={Package} label={t.admin.overview.stats.totalProducts} value={stats.totalProducts} />
        <StatCard icon={Clock3} label={t.admin.overview.stats.pendingApprovals} value={stats.pendingApprovals} />
        <StatCard icon={ShoppingBag} label={t.admin.overview.stats.totalOrders} value={stats.totalOrders} />
        <StatCard icon={CheckCircle2} label={t.admin.overview.stats.completedOrders} value={stats.completedOrders} />
        <StatCard icon={ArrowLeftRight} label={t.admin.overview.stats.totalExchanges} value={stats.totalExchanges} />
        <StatCard icon={Clock3} label={t.admin.overview.stats.pendingExchangeProposals} value={stats.pendingExchangeProposals} />
        <StatCard icon={Star} label={t.admin.overview.stats.totalReviews} value={stats.totalReviews} />
        <StatCard icon={Flag} label={t.admin.overview.stats.pendingReports} value={stats.pendingReports} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card-base p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-text">{t.admin.overview.revenue.title}</h2>
            <Badge tone="accent">{t.admin.layout.mockBadge}</Badge>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-surface-alt p-4">
              <p className="text-xs text-text-muted">{t.admin.overview.revenue.purchaseRevenue}</p>
              <p className="mt-1 font-display text-xl font-semibold text-text">{formatDJF(stats.purchaseRevenue)}</p>
            </div>
            <div className="rounded-xl bg-surface-alt p-4">
              <p className="text-xs text-text-muted">{t.admin.overview.revenue.exchangeCommissions}</p>
              <p className="mt-1 font-display text-xl font-semibold text-text">{formatDJF(stats.exchangeCommissions)}</p>
            </div>
          </div>
          <p className="mt-3 text-xs text-text-muted">{t.admin.overview.revenue.note}</p>
        </div>

        <div className="card-base p-5">
          <h2 className="font-display text-lg font-semibold text-text">{t.admin.overview.chart.title}</h2>
          <div className="mt-4 space-y-3">
            {chartItems.map((item) => (
              <div key={item.label}>
                <div className="mb-1 flex justify-between text-xs text-text-muted"><span>{item.label}</span><span>{item.value}</span></div>
                <div className="h-2.5 rounded-full bg-surface-alt overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(item.value / chartMax) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="card-base p-5">
          <h2 className="font-display text-base font-semibold text-text">{t.admin.overview.recent.registrations}</h2>
          <ul className="mt-3 space-y-2">
            {recentRegistrations.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 text-sm border-b border-border/60 pb-2 last:border-0 last:pb-0">
                <span className="text-text truncate">{u.name}</span>
                <span className="text-text-muted text-xs shrink-0">{u.registeredAt ? formatDate(u.registeredAt, locale) : "—"}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-base p-5">
          <h2 className="font-display text-base font-semibold text-text">{t.admin.overview.recent.orders}</h2>
          <ul className="mt-3 space-y-2">
            {recentOrders.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 text-sm border-b border-border/60 pb-2 last:border-0 last:pb-0">
                <span className="text-text truncate">{o.orderNumber} · {formatDJF(o.totalDJF)}</span>
                <span className="text-text-muted text-xs shrink-0">{formatDate(o.createdAt, locale)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-base p-5">
          <h2 className="font-display text-base font-semibold text-text">{t.admin.overview.recent.exchanges}</h2>
          <ul className="mt-3 space-y-2">
            {recentExchanges.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3 text-sm border-b border-border/60 pb-2 last:border-0 last:pb-0">
                <span className="text-text truncate">{e.id.toUpperCase()} · {t.admin.exchanges.status[e.status]} · {formatDJF(e.totalCommissionDJF)}</span>
                <span className="text-text-muted text-xs shrink-0">{formatDate(e.createdAt, locale)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="card-base p-5">
          <h2 className="font-display text-base font-semibold text-text">{t.admin.overview.recent.reports}</h2>
          <ul className="mt-3 space-y-2">
            {recentReports.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 text-sm border-b border-border/60 pb-2 last:border-0 last:pb-0">
                <span className="text-text truncate">{t.admin.reports.type[r.reason]} · {t.admin.reports.status[r.status]}</span>
                <span className="text-text-muted text-xs shrink-0">{formatDate(r.createdAt, locale)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="card-base p-5">
        <h2 className="font-display text-base font-semibold text-text">{t.admin.overview.recent.products}</h2>
        <ul className="mt-3 space-y-2">
          {recentProducts.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 text-sm border-b border-border/60 pb-2 last:border-0 last:pb-0">
              <span className="text-text truncate">{p.title[locale] ?? p.title.fr}</span>
              <span className="text-text-muted text-xs shrink-0">{formatDate(p.createdAt, locale)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
