"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Search, Eye } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { products as initialProducts, users, categories } from "@/data/mock";
import type { AdminProductStatus, Product } from "@/types";

type ModerationStatus = AdminProductStatus;

function mapInitialStatus(p: Product): ModerationStatus {
  if (p.status === "sold") return "SOLD";
  if (p.status === "pending") return "PENDING";
  if (p.status === "active") return "APPROVED";
  return "APPROVED";
}

export default function AdminProductsPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<(Product & { moderationStatus: ModerationStatus })[]>(
    () => initialProducts.map((p) => ({ ...p, moderationStatus: mapInitialStatus(p) }))
  );
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [listingType, setListingType] = useState("all");
  const [status, setStatus] = useState<"all" | ModerationStatus>("all");
  const [detail, setDetail] = useState<(Product & { moderationStatus: ModerationStatus }) | null>(null);
  const [confirm, setConfirm] = useState<{ id: string; next: ModerationStatus } | null>(null);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return items.filter((p) => {
      const seller = p.seller?.name ?? "";
      const title = p.title[locale] ?? p.title.fr;
      if (category !== "all" && p.categoryId !== category) return false;
      if (listingType !== "all" && p.listingType !== listingType) return false;
      if (status !== "all" && p.moderationStatus !== status) return false;
      if (!query) return true;
      return title.toLowerCase().includes(query) || seller.toLowerCase().includes(query);
    });
  }, [items, q, category, listingType, status, locale]);

  function apply() {
    if (!confirm) return;
    setItems((prev) => prev.map((p) => (p.id === confirm.id ? { ...p, moderationStatus: confirm.next } : p)));
    setDetail((d) => (d?.id === confirm.id ? { ...d, moderationStatus: confirm.next } : d));
    setConfirm(null);
  }

  const statusTone = (s: ModerationStatus) => s === "APPROVED" ? "success" : s === "PENDING" ? "accent" : s === "REJECTED" || s === "SUSPENDED" ? "muted" : "default";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">{t.admin.products.title}</h1>
        <p className="text-sm text-text-muted">{t.admin.products.subtitle}</p>
      </div>

      <div className="card-base p-4 grid gap-3 md:grid-cols-4">
        <div className="relative md:col-span-1">
          <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.admin.products.searchPlaceholder} className="w-full rounded-xl border border-border bg-surface ps-9 pe-3 py-2.5 text-sm" />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm">
          <option value="all">{t.admin.products.filters.allCategories}</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name[locale] ?? c.name.fr}</option>)}
        </select>
        <select value={listingType} onChange={(e) => setListingType(e.target.value)} className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm">
          <option value="all">{t.admin.products.filters.allTypes}</option>
          <option value="sale">{t.product.sale}</option>
          <option value="exchange">{t.product.exchange}</option>
          <option value="both">{t.product.both}</option>
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as "all" | ModerationStatus)} className="rounded-xl border border-border bg-surface px-3 py-2.5 text-sm">
          <option value="all">{t.admin.products.filters.allStatuses}</option>
          {(["PENDING","APPROVED","REJECTED","SUSPENDED","SOLD","EXCHANGED"] as ModerationStatus[]).map((s) => <option key={s} value={s}>{t.admin.products.status[s]}</option>)}
        </select>
      </div>

      <div className="card-base overflow-x-auto">
        <table className="w-full min-w-[1000px] text-sm">
          <thead className="bg-surface-alt text-text-muted"><tr>
            <th className="text-start px-4 py-3 font-medium">{t.admin.products.columns.image}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.products.columns.title}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.products.columns.seller}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.products.columns.category}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.products.columns.price}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.products.columns.listingType}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.products.columns.createdAt}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.products.columns.status}</th>
            <th className="text-end px-4 py-3 font-medium">{t.admin.products.columns.actions}</th>
          </tr></thead>
          <tbody>
            {filtered.map((p) => {
              const seller = p.seller?.name ?? "—";
              const cat = categories.find((c) => c.id === p.categoryId);
              const title = p.title[locale] ?? p.title.fr;
              const listingLabel = ({ sale: t.product.sale, exchange: t.product.exchange, both: t.product.both } as Record<string, string>)[p.listingType] ?? p.listingType;
              return (
                <tr key={p.id} className="border-t border-border/60">
                  <td className="px-4 py-3"><div className="relative h-12 w-12 rounded-lg overflow-hidden bg-surface-alt"><Image src={p.images[0]} alt="" fill className="object-cover" sizes="48px" /></div></td>
                  <td className="px-4 py-3 font-medium text-text max-w-[220px] truncate">{title}</td>
                  <td className="px-4 py-3 text-text-muted">{seller}</td>
                  <td className="px-4 py-3 text-text-muted">{cat?.name[locale] ?? p.categoryId}</td>
                  <td className="px-4 py-3 text-text-muted">{formatDJF(p.priceDJF)}</td>
                  <td className="px-4 py-3 text-text-muted">{listingLabel}</td>
                  <td className="px-4 py-3 text-text-muted">{formatDate(p.createdAt, locale)}</td>
                  <td className="px-4 py-3"><Badge tone={statusTone(p.moderationStatus)}>{t.admin.products.status[p.moderationStatus]}</Badge></td>
                  <td className="px-4 py-3"><div className="flex justify-end gap-2 flex-wrap">
                    <Button variant="secondary" size="sm" onClick={() => setDetail(p)}><Eye size={14} aria-hidden="true" />{t.admin.common.view}</Button>
                    {p.moderationStatus === "PENDING" && <Button size="sm" onClick={() => setConfirm({ id: p.id, next: "APPROVED" })}>{t.admin.common.approve}</Button>}
                    {p.moderationStatus === "PENDING" && <Button variant="secondary" size="sm" onClick={() => setConfirm({ id: p.id, next: "REJECTED" })}>{t.admin.common.reject}</Button>}
                    {(p.moderationStatus === "APPROVED") && <Button variant="secondary" size="sm" onClick={() => setConfirm({ id: p.id, next: "SUSPENDED" })}>{t.admin.common.suspend}</Button>}
                    {(p.moderationStatus === "SUSPENDED" || p.moderationStatus === "REJECTED") && <Button size="sm" onClick={() => setConfirm({ id: p.id, next: "APPROVED" })}>{t.admin.common.restore}</Button>}
                  </div></td>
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
            <h2 className="font-display text-xl font-semibold text-text">{t.admin.products.detailsTitle}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-[160px_1fr]">
              <div className="relative h-40 w-full rounded-xl overflow-hidden bg-surface-alt"><Image src={detail.images[0]} alt="" fill className="object-cover" sizes="160px" /></div>
              <div className="space-y-2 text-sm">
                <p className="font-medium text-text">{detail.title[locale] ?? detail.title.fr}</p>
                <p className="text-text-muted">{detail.seller?.name ?? "—"}</p>
                <p className="text-text-muted">{formatDJF(detail.priceDJF)} · {({ sale: t.product.sale, exchange: t.product.exchange, both: t.product.both } as Record<string, string>)[detail.listingType] ?? detail.listingType}</p>
                <p><Badge tone={statusTone(detail.moderationStatus)}>{t.admin.products.status[detail.moderationStatus]}</Badge></p>
                <p className="text-text-muted">{detail.description[locale] ?? detail.description.fr}</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end"><Button variant="secondary" onClick={() => setDetail(null)}>{t.admin.common.close}</Button></div>
          </div>
        </div>
      )}

      {confirm && (
        <DashboardConfirmDialog
          title={confirm.next === "APPROVED" ? t.admin.products.confirmApproveTitle : confirm.next === "REJECTED" ? t.admin.products.confirmRejectTitle : confirm.next === "SUSPENDED" ? t.admin.products.confirmSuspendTitle : t.admin.products.confirmRestoreTitle}
          body={confirm.next === "APPROVED" ? (items.find(i=>i.id===confirm.id)?.moderationStatus === "PENDING" ? t.admin.products.confirmApproveBody : t.admin.products.confirmRestoreBody) : confirm.next === "REJECTED" ? t.admin.products.confirmRejectBody : confirm.next === "SUSPENDED" ? t.admin.products.confirmSuspendBody : t.admin.products.confirmRestoreBody}
          confirmLabel={confirm.next === "APPROVED" ? (items.find(i=>i.id===confirm.id)?.moderationStatus === "PENDING" ? t.admin.common.approve : t.admin.common.restore) : confirm.next === "REJECTED" ? t.admin.common.reject : confirm.next === "SUSPENDED" ? t.admin.common.suspend : t.admin.common.restore}
          cancelLabel={t.admin.common.cancel}
          tone={confirm.next === "REJECTED" || confirm.next === "SUSPENDED" ? "danger" : "primary"}
          onConfirm={apply}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
