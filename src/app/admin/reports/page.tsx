"use client";

import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { adminReports as initialReports, users, products, orders, adminExchangeProposals } from "@/data/mock";
import type { AdminReport, ReportStatus, ReportType } from "@/types";

export default function AdminReportsPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<AdminReport[]>(initialReports);
  const [typeFilter, setTypeFilter] = useState<"all" | ReportType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ReportStatus>("all");
  const [detail, setDetail] = useState<AdminReport | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const filtered = useMemo(() => {
    return [...items]
      .filter((r) => (typeFilter === "all" ? true : r.reason === typeFilter))
      .filter((r) => (statusFilter === "all" ? true : r.status === statusFilter))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [items, typeFilter, statusFilter]);

  const name = (id?: string) => (id ? users.find((u) => u.id === id)?.name ?? id : "—");
  const target = (r: AdminReport) => {
    if (r.reportedUserId) return `${t.admin.common.user}: ${name(r.reportedUserId)}`;
    if (r.productId) {
      const p = products.find((x) => x.id === r.productId);
      return `${t.admin.common.product}: ${p ? (p.title[locale] ?? p.title.fr) : r.productId}`;
    }
    if (r.orderId) return `${t.admin.common.order}: ${orders.find((o) => o.id === r.orderId)?.orderNumber ?? r.orderId}`;
    if (r.exchangeId) return `${t.admin.common.exchange}: ${r.exchangeId.toUpperCase()}`;
    return "—";
  };

  function openDetail(r: AdminReport) {
    setDetail(r);
    setNoteDraft(r.internalNote ?? "");
  }

  function updateReport(id: string, patch: Partial<AdminReport>) {
    setItems((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    setDetail((d) => (d?.id === id ? { ...d, ...patch } : d));
  }

  function saveNote() {
    if (!detail) return;
    updateReport(detail.id, { internalNote: noteDraft.trim() || undefined });
  }

  const statusTone = (s: ReportStatus) => (s === "RESOLVED" ? "success" : s === "OPEN" || s === "UNDER_REVIEW" ? "accent" : "muted");

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">{t.admin.reports.title}</h1>
        <p className="text-sm text-text-muted">{t.admin.reports.subtitle}</p>
        <p className="mt-1 text-xs text-accent">{t.admin.reports.noRealResolution}</p>
      </div>

      <div className="card-base p-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm">
          <span className="text-text-muted block mb-1">{t.admin.reports.filters.type}</span>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as "all" | ReportType)} className="w-full rounded-xl border border-border bg-surface px-3 py-2.5">
            <option value="all">{t.admin.reports.filters.allTypes}</option>
            {(Object.keys(t.admin.reports.type) as ReportType[]).map((k) => <option key={k} value={k}>{t.admin.reports.type[k]}</option>)}
          </select>
        </label>
        <label className="text-sm">
          <span className="text-text-muted block mb-1">{t.admin.reports.filters.status}</span>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | ReportStatus)} className="w-full rounded-xl border border-border bg-surface px-3 py-2.5">
            <option value="all">{t.admin.reports.filters.allStatuses}</option>
            {(Object.keys(t.admin.reports.status) as ReportStatus[]).map((k) => <option key={k} value={k}>{t.admin.reports.status[k]}</option>)}
          </select>
        </label>
      </div>

      <div className="card-base overflow-x-auto">
        <table className="w-full min-w-[950px] text-sm">
          <thead className="bg-surface-alt text-text-muted">
            <tr>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reports.columns.reporter}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reports.columns.target}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reports.columns.type}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reports.columns.status}</th>
              <th className="text-start px-4 py-3 font-medium">{t.admin.reports.columns.date}</th>
              <th className="text-end px-4 py-3 font-medium">{t.admin.reports.columns.actions}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.id} className="border-t border-border/60">
                <td className="px-4 py-3 text-text">{name(r.reporterId)}</td>
                <td className="px-4 py-3 text-text-muted max-w-[260px] truncate">{target(r)}</td>
                <td className="px-4 py-3 text-text-muted">{t.admin.reports.type[r.reason]}</td>
                <td className="px-4 py-3"><Badge tone={statusTone(r.status)}>{t.admin.reports.status[r.status]}</Badge></td>
                <td className="px-4 py-3 text-text-muted">{formatDate(r.createdAt, locale)}</td>
                <td className="px-4 py-3 text-end">
                  <Button variant="secondary" size="sm" onClick={() => openDetail(r)}><Eye size={14} aria-hidden="true" />{t.admin.common.inspect}</Button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-text-muted">{t.admin.common.noResults}</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" onClick={() => setDetail(null)} />
          <div className="relative z-10 w-full max-w-3xl rounded-2xl border border-border bg-surface p-6 shadow-xl max-h-[90vh] overflow-auto" role="dialog" aria-modal="true" aria-label={t.admin.reports.detailsTitle}>
            <h2 className="font-display text-xl font-semibold text-text">{t.admin.reports.detailsTitle}</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2 text-sm">
              <div><dt className="text-text-muted">{t.admin.reports.columns.reporter}</dt><dd className="text-text">{name(detail.reporterId)}</dd></div>
              <div><dt className="text-text-muted">{t.admin.reports.columns.target}</dt><dd className="text-text">{target(detail)}</dd></div>
              <div><dt className="text-text-muted">{t.admin.reports.columns.type}</dt><dd className="text-text">{t.admin.reports.type[detail.reason]}</dd></div>
              <div><dt className="text-text-muted">{t.admin.reports.columns.date}</dt><dd className="text-text">{formatDate(detail.createdAt, locale)}</dd></div>
            </dl>

            <div className="mt-4">
              <p className="text-sm text-text-muted">{t.admin.reports.description}</p>
              <p className="mt-1 text-sm text-text whitespace-pre-wrap">{detail.description}</p>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-sm">
                <span className="text-text-muted block mb-1">{t.admin.reports.changeStatus}</span>
                <select
                  value={detail.status}
                  onChange={(e) => updateReport(detail.id, { status: e.target.value as ReportStatus })}
                  className="w-full rounded-xl border border-border bg-surface px-3 py-2.5"
                >
                  {(Object.keys(t.admin.reports.status) as ReportStatus[]).map((s) => (
                    <option key={s} value={s}>{t.admin.reports.status[s]}</option>
                  ))}
                </select>
              </label>
              <div className="text-sm">
                <p className="text-text-muted mb-1">{t.admin.common.status}</p>
                <Badge tone={statusTone(detail.status)}>{t.admin.reports.status[detail.status]}</Badge>
              </div>
            </div>

            <div className="mt-4">
              <label className="text-sm text-text-muted block mb-1" htmlFor="report-note">{t.admin.reports.internalNote}</label>
              <textarea
                id="report-note"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={4}
                className="w-full rounded-xl border border-border bg-surface px-3 py-2.5 text-sm text-text"
                placeholder={t.admin.common.notePlaceholder}
              />
              <div className="mt-2 flex items-center gap-3">
                <Button size="sm" onClick={saveNote}>{t.admin.reports.saveNote}</Button>
                <span className="text-xs text-text-muted">{t.admin.common.noteSaved}</span>
              </div>
            </div>

            <p className="mt-4 text-xs text-accent">{t.admin.reports.noRealResolution}</p>
            <div className="mt-6 flex justify-end"><Button variant="secondary" onClick={() => setDetail(null)}>{t.admin.common.close}</Button></div>
          </div>
        </div>
      )}
    </div>
  );
}
