"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Pencil, Trash2, Plus, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { categories, dashboardUserProducts } from "@/data/mock";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import type { ListingType, Product, ProductListingStatus } from "@/types";

function statusTone(status?: ProductListingStatus): "success" | "accent" | "muted" | "default" {
  switch (status) {
    case "active": return "success";
    case "pending": return "accent";
    case "sold": return "muted";
    default: return "default";
  }
}

export default function DashboardProductsPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<Product[]>(() => dashboardUserProducts.map((p) => ({ ...p })));
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ProductListingStatus>("all");
  const [typeFilter, setTypeFilter] = useState<"all" | ListingType>("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editItem, setEditItem] = useState<Product | null>(null);
  const [editForm, setEditForm] = useState({ title: "", priceDJF: "", exchangeValueDJF: "", status: "active" as ProductListingStatus, listingType: "sale" as ListingType });
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => {
      const status = p.status ?? "active";
      if (statusFilter !== "all" && status !== statusFilter) return false;
      if (typeFilter !== "all" && p.listingType !== typeFilter) return false;
      if (!q) return true;
      const hay = `${p.title[locale]} ${p.brand ?? ""} ${categories.find((c) => c.id === p.categoryId)?.name[locale] ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [items, query, statusFilter, typeFilter, locale]);

  function openEdit(p: Product) {
    setEditItem(p);
    setEditForm({
      title: p.title[locale],
      priceDJF: String(p.priceDJF),
      exchangeValueDJF: String(p.exchangeValueDJF ?? ""),
      status: p.status ?? "active",
      listingType: p.listingType,
    });
  }

  function saveEdit() {
    if (!editItem) return;
    const price = Number(editForm.priceDJF.replace(/\s/g, ""));
    const exchange = Number(editForm.exchangeValueDJF.replace(/\s/g, ""));
    setItems((prev) => prev.map((p) => {
      if (p.id !== editItem.id) return p;
      return {
        ...p,
        title: { ...p.title, [locale]: editForm.title.trim() || p.title[locale] },
        priceDJF: Number.isFinite(price) && price > 0 ? Math.round(price) : p.priceDJF,
        exchangeValueDJF: Number.isFinite(exchange) && exchange > 0 ? Math.round(exchange) : p.exchangeValueDJF,
        status: editForm.status,
        listingType: editForm.listingType,
      };
    }));
    setEditItem(null);
    setNotice(t.dashboard.products.editSuccess);
    window.setTimeout(() => setNotice(null), 2500);
  }

  function confirmDelete() {
    if (!deleteId) return;
    setItems((prev) => prev.filter((p) => p.id !== deleteId));
    setDeleteId(null);
    setNotice(t.dashboard.products.deleteSuccess);
    window.setTimeout(() => setNotice(null), 2500);
  }

  const listingLabel = (type: ListingType) => ({ sale: t.product.sale, exchange: t.product.exchange, both: t.product.both }[type]);
  const statusLabel = (s?: ProductListingStatus) => t.dashboard.products.status[s ?? "active"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">{t.dashboard.products.title}</h1>
          <p className="mt-2 text-sm leading-6 text-text-muted">{t.dashboard.products.subtitle}</p>
        </div>
        <Link href="/sell">
          <Button type="button"><Plus size={16} aria-hidden="true" /> {t.dashboard.products.create}</Button>
        </Link>
      </div>

      {notice && (
        <div className="rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success" role="status" aria-live="polite">
          {notice}
        </div>
      )}

      <section className="card-base p-5 sm:p-6">
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_180px]">
          <label className="relative block">
            <span className="sr-only">{t.dashboard.products.search}</span>
            <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-text-soft" aria-hidden="true" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.dashboard.products.search}
              className="h-11 w-full rounded-xl border border-border bg-bg ps-9 pe-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring"
            />
          </label>
          <label>
            <span className="sr-only">{t.dashboard.products.filterStatus}</span>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | ProductListingStatus)} className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring">
              <option value="all">{t.dashboard.products.filterStatus}: {t.dashboard.products.all}</option>
              <option value="active">{t.dashboard.products.status.active}</option>
              <option value="pending">{t.dashboard.products.status.pending}</option>
              <option value="inactive">{t.dashboard.products.status.inactive}</option>
              <option value="sold">{t.dashboard.products.status.sold}</option>
            </select>
          </label>
          <label>
            <span className="sr-only">{t.dashboard.products.filterType}</span>
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as "all" | ListingType)} className="h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring">
              <option value="all">{t.dashboard.products.filterType}: {t.dashboard.products.all}</option>
              <option value="sale">{t.product.sale}</option>
              <option value="exchange">{t.product.exchange}</option>
              <option value="both">{t.product.both}</option>
            </select>
          </label>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm rtl:text-right">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-text-muted">
                <th className="px-3 py-3 font-medium">{t.dashboard.products.columns.product}</th>
                <th className="px-3 py-3 font-medium">{t.dashboard.products.columns.category}</th>
                <th className="px-3 py-3 font-medium">{t.dashboard.products.columns.price}</th>
                <th className="px-3 py-3 font-medium">{t.dashboard.products.columns.type}</th>
                <th className="px-3 py-3 font-medium">{t.dashboard.products.columns.status}</th>
                <th className="px-3 py-3 font-medium">{t.dashboard.products.columns.date}</th>
                <th className="px-3 py-3 font-medium">{t.dashboard.products.columns.actions}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 py-10 text-center">
                    <p className="font-medium text-text">{t.dashboard.products.empty}</p>
                    <p className="mt-1 text-sm text-text-muted">{t.dashboard.products.emptyHint}</p>
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const cat = categories.find((c) => c.id === p.categoryId)?.name[locale] ?? "-";
                  const s = p.status ?? "active";
                  return (
                    <tr key={p.id} className="border-b border-border/70 align-middle last:border-0">
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-alt">
                            <Image src={p.images[0]} alt={p.title[locale]} fill className="object-cover" sizes="56px" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-text">{p.title[locale]}</p>
                            <p className="text-xs text-text-muted">{p.condition}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-4 text-text-muted">{cat}</td>
                      <td className="px-3 py-4">
                        <div className="font-medium text-text">{formatDJF(p.priceDJF)}</div>
                        {p.exchangeValueDJF ? <div className="text-xs text-text-muted">{t.dashboard.products.columns.exchangeValue}: {formatDJF(p.exchangeValueDJF)}</div> : null}
                      </td>
                      <td className="px-3 py-4"><Badge tone="default">{listingLabel(p.listingType)}</Badge></td>
                      <td className="px-3 py-4"><Badge tone={statusTone(s)}>{statusLabel(s)}</Badge></td>
                      <td className="px-3 py-4 text-text-muted">{formatDate(p.createdAt, locale)}</td>
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-2">
                          <Link href={`/products/${p.slug}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted hover:bg-surface-alt hover:text-text" aria-label={t.dashboard.common.view}>
                            <Eye size={15} aria-hidden="true" />
                          </Link>
                          <button type="button" onClick={() => openEdit(p)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted hover:bg-surface-alt hover:text-text" aria-label={t.dashboard.common.edit}>
                            <Pencil size={15} aria-hidden="true" />
                          </button>
                          <button type="button" onClick={() => setDeleteId(p.id)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-danger/20 text-danger hover:bg-danger/5" aria-label={t.dashboard.common.delete}>
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {deleteId && (
        <DashboardConfirmDialog
          title={t.dashboard.products.deleteTitle}
          body={t.dashboard.products.deleteBody}
          confirmLabel={t.dashboard.products.deleteConfirm}
          cancelLabel={t.dashboard.products.deleteCancel}
          tone="danger"
          onConfirm={confirmDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}

      {editItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" aria-hidden="true" onClick={() => setEditItem(null)} />
          <div role="dialog" aria-modal="true" aria-labelledby="edit-product-title" className="relative z-10 w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl">
            <button type="button" onClick={() => setEditItem(null)} className="absolute end-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-text-muted hover:bg-surface-alt" aria-label={t.dashboard.common.close}>
              <X size={18} aria-hidden="true" />
            </button>
            <h2 id="edit-product-title" className="font-display text-xl font-semibold text-text">{t.dashboard.products.editTitle}</h2>
            <p className="mt-1 text-sm text-text-muted">{editItem.title[locale]}</p>
            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-text">{t.dashboard.products.columns.product}</span>
                <input value={editForm.title} onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))} className="mt-2 h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-text">{t.dashboard.products.columns.price} (DJF)</span>
                  <input value={editForm.priceDJF} onChange={(e) => setEditForm((f) => ({ ...f, priceDJF: e.target.value }))} inputMode="numeric" className="mt-2 h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring" />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-text">{t.dashboard.products.columns.exchangeValue} (DJF)</span>
                  <input value={editForm.exchangeValueDJF} onChange={(e) => setEditForm((f) => ({ ...f, exchangeValueDJF: e.target.value }))} inputMode="numeric" className="mt-2 h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring" />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium text-text">{t.dashboard.products.columns.type}</span>
                  <select value={editForm.listingType} onChange={(e) => setEditForm((f) => ({ ...f, listingType: e.target.value as ListingType }))} className="mt-2 h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring">
                    <option value="sale">{t.product.sale}</option>
                    <option value="exchange">{t.product.exchange}</option>
                    <option value="both">{t.product.both}</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-text">{t.dashboard.products.columns.status}</span>
                  <select value={editForm.status} onChange={(e) => setEditForm((f) => ({ ...f, status: e.target.value as ProductListingStatus }))} className="mt-2 h-11 w-full rounded-xl border border-border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring">
                    <option value="active">{t.dashboard.products.status.active}</option>
                    <option value="pending">{t.dashboard.products.status.pending}</option>
                    <option value="inactive">{t.dashboard.products.status.inactive}</option>
                    <option value="sold">{t.dashboard.products.status.sold}</option>
                  </select>
                </label>
              </div>
            </div>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="secondary" onClick={() => setEditItem(null)}>{t.dashboard.products.cancel}</Button>
              <Button type="button" onClick={saveEdit}>{t.dashboard.products.save}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
