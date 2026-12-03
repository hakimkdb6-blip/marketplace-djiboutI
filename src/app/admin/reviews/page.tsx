"use client";

import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { reviews as initialReviews, users, products } from "@/data/mock";
import type { Review, ReviewStatus } from "@/types";

export default function AdminReviewsPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<Review[]>(initialReviews);
  const [detail, setDetail] = useState<Review | null>(null);
  const [confirm, setConfirm] = useState<{ id: string; next: ReviewStatus } | null>(null);

  const sorted = useMemo(
    () => [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [items]
  );

  const name = (id: string) => users.find((u) => u.id === id)?.name ?? id;
  const productTitle = (id: string) => {
    const p = products.find((x) => x.id === id);
    return p ? (p.title[locale] ?? p.title.fr) : id;
  };

  function apply() {
    if (!confirm) return;
    setItems((prev) => prev.map((r) => (r.id === confirm.id ? { ...r, status: confirm.next } : r)));
    setDetail((d) => (d?.id === confirm.id ? { ...d, status: confirm.next } : d));
    setConfirm(null);
  }

  const tone = (s: ReviewStatus) => (s === "PUBLISHED" ? "success" : s === "PENDING" ? "accent" : "muted");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">{t.admin.reviews.title}</h1>
        <p className="text-sm text-text-muted">{t.admin.reviews.subtitle}</p>
      </div>

      <div className="card-base overflow-x-auto">
        <table className="w-full min-w-[1050px] text-sm">
          <thead className="bg-surface-alt text-text-muted">
            <tr>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reviews.columns.reviewer}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reviews.columns.seller}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reviews.columns.product}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reviews.columns.rating}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reviews.columns.comment}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reviews.columns.date}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reviews.columns.status}</th>
              <th className="text-end px-4 py-3 font-medium">{t.admin.reviews.columns.actions}</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.id} className="border-t border-border/60">
                <td className="px-4 py-3 text-text">{name(r.reviewerId)}</td>
                <td className="px-4 py-3 text-text-muted">{name(r.reviewedUserId)}</td>
                <td className="px-4 py-3 text-text-muted max-w-[180px] truncate">{productTitle(r.productId)}</td>
                <td className="px-4 py-3 text-text-muted">{r.rating}/5</td>
                <td className="px-4 py-3 text-text-muted max-w-[240px] truncate">{r.comment}</td>
                <td className="px-4 py-3 text-text-muted">{formatDate(r.createdAt, locale)}</td>
                <td className="px-4 py-3"><Badge tone={tone(r.status)}>{t.admin.reviews.status[r.status]}</Badge></td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2 flex-wrap">
                    <Button variant="secondary" size="sm" onClick={() => setDetail(r)}><Eye size={14} aria-hidden="true" />{t.admin.common.inspect}</Button>
                    {r.status === "PENDING" && (
                      <Button size="sm" onClick={() => setConfirm({ id: r.id, next: "PUBLISHED" })}>{t.admin.reviews.approve}</Button>
                    )}
                    {r.status === "PUBLISHED" && (
                      <Button variant="secondary" size="sm" onClick={() => setConfirm({ id: r.id, next: "HIDDEN" })}>{t.admin.reviews.hide}</Button>
                    )}
                    {r.status === "HIDDEN" && (
                      <Button size="sm" onClick={() => setConfirm({ id: r.id, next: "PUBLISHED" })}>{t.admin.reviews.restore}</Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {sorted.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-text-muted">{t.admin.common.noResults}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" onClick={() => setDetail(null)} />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-border bg-surface p-6 shadow-xl max-h-[90vh] overflow-auto" role="dialog" aria-modal="true" aria-label={t.admin.reviews.detailsTitle}>
            <h2 className="font-display text-xl font-semibold text-text">{t.admin.reviews.detailsTitle}</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
              <div><dt className="text-text-muted">{t.admin.reviews.columns.reviewer}</dt><dd className="text-text">{name(detail.reviewerId)}</dd></div>
              <div><dt className="text-text-muted">{t.admin.reviews.columns.seller}</dt><dd className="text-text">{name(detail.reviewedUserId)}</dd></div>
              <div><dt className="text-text-muted">{t.admin.reviews.columns.product}</dt><dd className="text-text">{productTitle(detail.productId)}</dd></div>
              <div><dt className="text-text-muted">{t.admin.reviews.columns.rating}</dt><dd className="text-text">{detail.rating}/5</dd></div>
              <div><dt className="text-text-muted">{t.admin.reviews.columns.date}</dt><dd className="text-text">{formatDate(detail.createdAt, locale)}</dd></div>
              <div><dt className="text-text-muted">{t.admin.reviews.columns.status}</dt><dd><Badge tone={tone(detail.status)}>{t.admin.reviews.status[detail.status]}</Badge></dd></div>
            </dl>
            <div className="mt-4">
              <p className="text-sm text-text-muted">{t.admin.reviews.columns.comment}</p>
              <p className="mt-1 text-sm text-text whitespace-pre-wrap">{detail.comment}</p>
            </div>
            {detail.sellerResponse && (
              <div className="mt-4 rounded-xl bg-surface-alt p-4">
                <p className="text-sm text-text-muted">{t.dashboard.reviews.card.sellerResponse}</p>
                <p className="mt-1 text-sm text-text whitespace-pre-wrap">{detail.sellerResponse}</p>
              </div>
            )}
            <div className="mt-6 flex justify-end"><Button variant="secondary" onClick={() => setDetail(null)}>{t.admin.common.close}</Button></div>
          </div>
        </div>
      )}

      {confirm && (
        <DashboardConfirmDialog
          title={confirm.next === "PUBLISHED" ? t.admin.reviews.approve : t.admin.reviews.hide}
          body={t.admin.reviews.updated}
          confirmLabel={confirm.next === "PUBLISHED" ? (items.find(r => r.id === confirm.id)?.status === "HIDDEN" ? t.admin.reviews.restore : t.admin.reviews.approve) : t.admin.reviews.hide}
          cancelLabel={t.admin.common.cancel}
          tone={confirm.next === "HIDDEN" ? "danger" : "primary"}
          onConfirm={apply}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
