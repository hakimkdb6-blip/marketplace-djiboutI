"use client";

import { useMemo, useState } from "react";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { adminExchangeProposals as initialExchanges, users, products } from "@/data/mock";
import type { AdminExchangeProposal, AdminExchangeStatus } from "@/types";

export default function AdminExchangesPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<AdminExchangeProposal[]>(initialExchanges);
  const [detail, setDetail] = useState<AdminExchangeProposal | null>(null);

  const sorted = useMemo(() => [...items].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [items]);

  function updateStatus(id: string, status: AdminExchangeStatus) {
    setItems((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    setDetail((d) => (d?.id === id ? { ...d, status } : d));
  }

  const name = (id: string) => users.find((u) => u.id === id)?.name ?? id;
  const productTitle = (id: string) => {
    const p = products.find((x) => x.id === id);
    return p ? (p.title[locale] ?? p.title.fr) : id;
  };

  const tone = (s: AdminExchangeStatus) => s === "COMPLETED" || s === "ACCEPTED" ? "success" : s === "PENDING" ? "accent" : "muted";

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">{t.admin.exchanges.title}</h1>
        <p className="text-sm text-text-muted">{t.admin.exchanges.subtitle}</p>
        <p className="mt-2 text-xs rounded-lg bg-accent/10 border border-accent/20 p-3 text-text">{t.admin.exchanges.rule}</p>
      </div>

      <div className="card-base overflow-x-auto">
        <table className="w-full min-w-[1100px] text-sm">
          <thead className="bg-surface-alt text-text-muted"><tr>
            <th className="text-start px-4 py-3 font-medium">{t.admin.exchanges.columns.proposal}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.exchanges.columns.users}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.exchanges.columns.products}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.exchanges.columns.declaredValues}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.exchanges.columns.commissions}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.exchanges.columns.totalCommission}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.exchanges.columns.status}</th>
            <th className="text-start px-4 py-3 font-medium">{t.admin.exchanges.columns.date}</th>
            <th className="text-end px-4 py-3 font-medium">{t.admin.exchanges.columns.actions}</th>
          </tr></thead>
          <tbody>
            {sorted.map((e) => (
              <tr key={e.id} className="border-t border-border/60">
                <td className="px-4 py-3 font-medium text-text">{e.id.toUpperCase()}</td>
                <td className="px-4 py-3 text-text-muted">{name(e.proposerId)} → {name(e.receiverId)}</td>
                <td className="px-4 py-3 text-text-muted max-w-[220px]"><div className="truncate">{productTitle(e.proposerProductId)}</div><div className="truncate">{productTitle(e.receiverProductId)}</div></td>
                <td className="px-4 py-3 text-text-muted">{formatDJF(e.proposerDeclaredValueDJF)} / {formatDJF(e.receiverDeclaredValueDJF)}</td>
                <td className="px-4 py-3 text-text-muted">{formatDJF(e.proposerCommissionDJF)} / {formatDJF(e.receiverCommissionDJF)}</td>
                <td className="px-4 py-3 font-medium text-text">{formatDJF(e.totalCommissionDJF)}</td>
                <td className="px-4 py-3"><Badge tone={tone(e.status)}>{t.admin.exchanges.status[e.status]}</Badge></td>
                <td className="px-4 py-3 text-text-muted">{formatDate(e.createdAt, locale)}</td>
                <td className="px-4 py-3 text-end"><Button variant="secondary" size="sm" onClick={() => setDetail(e)}><Eye size={14} aria-hidden="true" />{t.admin.common.inspect}</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" aria-hidden="true" onClick={() => setDetail(null)} />
          <div className="relative z-10 w-full max-w-3xl rounded-2xl border border-border bg-surface p-6 shadow-xl max-h-[90vh] overflow-auto" role="dialog" aria-modal="true">
            <h2 className="font-display text-xl font-semibold text-text">{t.admin.exchanges.detailsTitle} — {detail.id.toUpperCase()}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm">
              <div className="rounded-xl bg-surface-alt p-4 space-y-1">
                <p className="font-medium text-text">{t.admin.exchanges.proposer}: {name(detail.proposerId)}</p>
                <p className="text-text-muted">{t.admin.common.product}: {productTitle(detail.proposerProductId)}</p>
                <p className="text-text-muted">{t.admin.exchanges.declaredValue}: {formatDJF(detail.proposerDeclaredValueDJF)}</p>
                <p className="text-text-muted">{t.admin.exchanges.commission}: {formatDJF(detail.proposerCommissionDJF)}</p>
              </div>
              <div className="rounded-xl bg-surface-alt p-4 space-y-1">
                <p className="font-medium text-text">{t.admin.exchanges.receiver}: {name(detail.receiverId)}</p>
                <p className="text-text-muted">{t.admin.common.product}: {productTitle(detail.receiverProductId)}</p>
                <p className="text-text-muted">{t.admin.exchanges.declaredValue}: {formatDJF(detail.receiverDeclaredValueDJF)}</p>
                <p className="text-text-muted">{t.admin.exchanges.commission}: {formatDJF(detail.receiverCommissionDJF)}</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-accent/20 bg-accent/10 p-4 text-sm">
              <p className="font-medium text-text">{t.admin.exchanges.total}: {formatDJF(detail.totalCommissionDJF)}</p>
              <p className="text-text-muted mt-1">{t.admin.exchanges.rule}</p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-sm text-text-muted self-center">{t.admin.exchanges.simulateAction}:</span>
              <Button variant="secondary" size="sm" onClick={() => updateStatus(detail.id, "ACCEPTED")}>{t.admin.exchanges.markReviewed}</Button>
              <Button variant="secondary" size="sm" onClick={() => updateStatus(detail.id, "COMPLETED")}>{t.admin.exchanges.markResolved}</Button>
              <Button variant="secondary" size="sm" onClick={() => updateStatus(detail.id, "REJECTED")}>{t.admin.common.reject}</Button>
            </div>
            <p className="mt-2 text-xs text-text-muted">{t.admin.exchanges.updated}</p>
            <div className="mt-6 flex justify-end"><Button variant="secondary" onClick={() => setDetail(null)}>{t.admin.common.close}</Button></div>
          </div>
        </div>
      )}
    </div>
  );
}
