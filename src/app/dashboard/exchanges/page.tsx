"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Eye, Check, X, Ban } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { calculateExchangeCommission } from "@/lib/exchange/commission";
import { dashboardExchanges as initialExchanges } from "@/data/mock";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import { ExchangeStatusBadge } from "@/components/exchange/ExchangeStatusBadge";
import type { DashboardExchange, ExchangeProposalStatus } from "@/types";

type ActionType = "accept" | "reject" | "cancel";

function canAcceptReject(status: ExchangeProposalStatus) {
  return status === "pending";
}

function canCancel(status: ExchangeProposalStatus) {
  return status === "pending" || status === "accepted";
}

export default function DashboardExchangesPage() {
  const { t, locale } = useI18n();
  const [items, setItems] = useState<DashboardExchange[]>(() =>
    initialExchanges.map((e) => ({ ...e })),
  );
  const [detail, setDetail] = useState<DashboardExchange | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ id: string; action: ActionType } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const sorted = useMemo(
    () => [...items].sort((a, b) => +new Date(b.date) - +new Date(a.date)),
    [items],
  );

  function openConfirm(id: string, action: ActionType) {
    setConfirmAction({ id, action });
  }

  function applyAction() {
    if (!confirmAction) return;
    const nextStatus: ExchangeProposalStatus =
      confirmAction.action === "accept"
        ? "accepted"
        : confirmAction.action === "reject"
          ? "rejected"
          : "cancelled";
    setItems((prev) =>
      prev.map((e) => (e.id === confirmAction.id ? { ...e, status: nextStatus } : e)),
    );
    setDetail((prev) => (prev && prev.id === confirmAction.id ? { ...prev, status: nextStatus } : prev));
    setConfirmAction(null);
    setNotice(t.dashboard.exchanges.statusUpdated);
    window.setTimeout(() => setNotice(null), 2500);
  }

  const confirmCopy: Record<ActionType, { title: string; body: string; confirm: string; tone: "primary" | "danger" }> = {
    accept: {
      title: t.dashboard.exchanges.confirmAcceptTitle,
      body: t.dashboard.exchanges.confirmAcceptBody,
      confirm: t.dashboard.exchanges.confirm,
      tone: "primary",
    },
    reject: {
      title: t.dashboard.exchanges.confirmRejectTitle,
      body: t.dashboard.exchanges.confirmRejectBody,
      confirm: t.dashboard.exchanges.confirm,
      tone: "danger",
    },
    cancel: {
      title: t.dashboard.exchanges.confirmCancelTitle,
      body: t.dashboard.exchanges.confirmCancelBody,
      confirm: t.dashboard.exchanges.confirm,
      tone: "danger",
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          {t.dashboard.exchanges.title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">{t.dashboard.exchanges.subtitle}</p>
      </div>

      {notice && (
        <div
          className="rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success"
          role="status"
          aria-live="polite"
        >
          {notice}
        </div>
      )}

      <section className="space-y-4">
        {sorted.length === 0 ? (
          <div className="card-base p-8 text-center">
            <p className="font-medium text-text">{t.dashboard.exchanges.empty}</p>
            <p className="mt-1 text-sm text-text-muted">{t.dashboard.exchanges.emptyHint}</p>
          </div>
        ) : (
          sorted.map((ex) => {
            const commission = calculateExchangeCommission(ex.requestedValueDJF, ex.offeredValueDJF);
            return (
              <article key={ex.id} className="card-base p-5 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-text">{ex.otherUser.name}</p>
                      <ExchangeStatusBadge status={ex.status} />
                      <span className="text-xs text-text-soft">{formatDate(ex.date, locale)}</span>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="flex items-center gap-3 rounded-xl bg-surface-alt p-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface">
                          <Image
                            src={ex.requestedProduct.images[0]}
                            alt={ex.requestedProduct.title[locale]}
                            fill
                            className="object-cover"
                            sizes="56px"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-wide text-text-soft">
                            {t.dashboard.exchanges.requested}
                          </p>
                          <p className="truncate text-sm font-medium text-text">
                            {ex.requestedProduct.title[locale]}
                          </p>
                          <p className="text-xs text-text-muted">{formatDJF(ex.requestedValueDJF)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl bg-surface-alt p-3">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface">
                          <Image
                            src={ex.offeredProduct.images[0]}
                            alt={ex.offeredProduct.title[locale]}
                            fill
                            className="object-cover"
                            sizes="56px"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-wide text-text-soft">
                            {t.dashboard.exchanges.offered}
                          </p>
                          <p className="truncate text-sm font-medium text-text">
                            {ex.offeredProduct.title[locale]}
                          </p>
                          <p className="text-xs text-text-muted">{formatDJF(ex.offeredValueDJF)}</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted">
                      <span>
                        {t.dashboard.exchanges.commissionA}: <span className="font-medium text-text">{formatDJF(commission.commissionA)}</span>
                      </span>
                      <span>
                        {t.dashboard.exchanges.commissionB}: <span className="font-medium text-text">{formatDJF(commission.commissionB)}</span>
                      </span>
                      <span>
                        {t.dashboard.exchanges.total}: <span className="font-medium text-primary">{formatDJF(commission.total)}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    <Button type="button" variant="secondary" size="sm" onClick={() => setDetail(ex)}>
                      <Eye size={14} aria-hidden="true" /> {t.dashboard.exchanges.viewDetails}
                    </Button>
                    {canAcceptReject(ex.status) && (
                      <>
                        <Button type="button" size="sm" onClick={() => openConfirm(ex.id, "accept")}>
                          <Check size={14} aria-hidden="true" /> {t.dashboard.exchanges.accept}
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          className="border-danger/20 text-danger hover:bg-danger/5"
                          onClick={() => openConfirm(ex.id, "reject")}
                        >
                          <X size={14} aria-hidden="true" /> {t.dashboard.exchanges.reject}
                        </Button>
                      </>
                    )}
                    {canCancel(ex.status) && !canAcceptReject(ex.status) && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="border-danger/20 text-danger hover:bg-danger/5"
                        onClick={() => openConfirm(ex.id, "cancel")}
                      >
                        <Ban size={14} aria-hidden="true" /> {t.dashboard.exchanges.cancel}
                      </Button>
                    )}
                    {canCancel(ex.status) && canAcceptReject(ex.status) && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-danger hover:bg-danger/5"
                        onClick={() => openConfirm(ex.id, "cancel")}
                      >
                        <Ban size={14} aria-hidden="true" /> {t.dashboard.exchanges.cancel}
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" aria-hidden="true" onClick={() => setDetail(null)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="exchange-detail-title"
            className="relative z-10 w-full max-w-2xl rounded-2xl border border-border bg-surface p-6 shadow-xl max-h-[calc(100vh-2rem)] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setDetail(null)}
              className="absolute end-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-text-muted hover:bg-surface-alt"
              aria-label={t.dashboard.common.close}
            >
              <X size={18} aria-hidden="true" />
            </button>

            <p className="text-sm font-medium text-primary">{t.dashboard.overview.eyebrow}</p>
            <h2 id="exchange-detail-title" className="mt-1 font-display text-xl font-semibold text-text">
              {t.dashboard.exchanges.detailsTitle}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <ExchangeStatusBadge status={detail.status} />
              <span className="text-xs text-text-muted">{formatDate(detail.date, locale)}</span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border p-4">
                <p className="text-[11px] uppercase tracking-wide text-text-soft">{t.dashboard.exchanges.requested}</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-alt">
                    <Image src={detail.requestedProduct.images[0]} alt={detail.requestedProduct.title[locale]} fill className="object-cover" sizes="64px" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text">{detail.requestedProduct.title[locale]}</p>
                    <p className="text-sm text-text-muted">{formatDJF(detail.requestedValueDJF)}</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-border p-4">
                <p className="text-[11px] uppercase tracking-wide text-text-soft">{t.dashboard.exchanges.offered}</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-alt">
                    <Image src={detail.offeredProduct.images[0]} alt={detail.offeredProduct.title[locale]} fill className="object-cover" sizes="64px" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text">{detail.offeredProduct.title[locale]}</p>
                    <p className="text-sm text-text-muted">{formatDJF(detail.offeredValueDJF)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-surface-alt p-4">
              <p className="text-sm font-medium text-text">{t.dashboard.exchanges.commission}</p>
              <p className="mt-1 text-xs text-text-muted">
                {t.dashboard.exchanges.otherUser}: <span className="font-medium text-text">{detail.otherUser.name}</span>
              </p>
              {(() => {
                const c = calculateExchangeCommission(detail.requestedValueDJF, detail.offeredValueDJF);
                return (
                  <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-text-muted">{t.dashboard.exchanges.commissionA}</dt>
                      <dd className="font-medium text-text">{formatDJF(c.commissionA)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-text-muted">{t.dashboard.exchanges.commissionB}</dt>
                      <dd className="font-medium text-text">{formatDJF(c.commissionB)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-text-muted">{t.dashboard.exchanges.total}</dt>
                      <dd className="font-semibold text-primary">{formatDJF(c.total)}</dd>
                    </div>
                  </dl>
                );
              })()}
              <p className="mt-3 text-[11px] leading-5 text-text-soft">
                {t.dashboard.exchanges.commissionNote}
              </p>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variant="secondary" onClick={() => setDetail(null)}>
                {t.dashboard.exchanges.back}
              </Button>
              {canAcceptReject(detail.status) && (
                <>
                  <Button type="button" onClick={() => openConfirm(detail.id, "accept")}>
                    {t.dashboard.exchanges.accept}
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="border-danger/20 text-danger hover:bg-danger/5"
                    onClick={() => openConfirm(detail.id, "reject")}
                  >
                    {t.dashboard.exchanges.reject}
                  </Button>
                </>
              )}
              {canCancel(detail.status) && !canAcceptReject(detail.status) && (
                <Button
                  type="button"
                  variant="secondary"
                  className="border-danger/20 text-danger hover:bg-danger/5"
                  onClick={() => openConfirm(detail.id, "cancel")}
                >
                  {t.dashboard.exchanges.cancel}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}

      {confirmAction && (
        <DashboardConfirmDialog
          title={confirmCopy[confirmAction.action].title}
          body={confirmCopy[confirmAction.action].body}
          confirmLabel={confirmCopy[confirmAction.action].confirm}
          cancelLabel={t.dashboard.common.cancel}
          tone={confirmCopy[confirmAction.action].tone}
          onConfirm={applyAction}
          onCancel={() => setConfirmAction(null)}
        />
      )}
    </div>
  );
}
