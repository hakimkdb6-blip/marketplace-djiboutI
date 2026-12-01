"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  ChevronRight,
  Info,
  MessageSquareText,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { categories } from "@/data/mock";
import { formatDJF } from "@/lib/format";
import { formatTemplate } from "@/lib/sell/draft";
import { useI18n } from "@/lib/i18n";
import {
  calculateExchangeCommission,
  getDeclaredExchangeValue,
} from "@/lib/exchange";
import type { ExchangeProposalStatus, Product, User } from "@/types";
import { ExchangeConfirmDialog } from "./ExchangeConfirmDialog";
import { ExchangeSuccessDialog } from "./ExchangeSuccessDialog";
import { ExchangeStatusBadge } from "./ExchangeStatusBadge";

interface ExchangePageClientProps {
  requestedProduct: Product;
  ownedProducts: Product[];
  currentUser: User;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="mt-1 truncate text-sm font-medium text-text">{value}</dd>
    </div>
  );
}

function ValueBar({
  value,
  max,
  tone,
  label,
}: {
  value: number;
  max: number;
  tone: "primary" | "accent";
  label: string;
}) {
  const width = max > 0 ? Math.max((value / max) * 100, 6) : 0;
  const barClass = tone === "primary" ? "bg-primary" : "bg-accent";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-xs">
        <span className="text-text-muted">{label}</span>
        <span className="font-semibold text-text">{formatDJF(value)}</span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-surface-alt"
        role="img"
        aria-label={`${label}: ${formatDJF(value)}`}
      >
        <div
          className={`h-full rounded-full ${barClass} transition-all duration-500`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

export function ExchangePageClient({
  requestedProduct,
  ownedProducts,
  currentUser,
}: ExchangePageClientProps) {
  const { locale, t } = useI18n();
  const [selectedId, setSelectedId] = useState("");
  const [message, setMessage] = useState("");
  const [hasAttemptedSend, setHasAttemptedSend] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [proposalStatus, setProposalStatus] =
    useState<ExchangeProposalStatus>("pending");

  const availableProducts = useMemo(
    () => ownedProducts.filter((product) => product.id !== requestedProduct.id),
    [ownedProducts, requestedProduct.id],
  );

  const selectedProduct = useMemo(
    () => availableProducts.find((product) => product.id === selectedId) ?? null,
    [availableProducts, selectedId],
  );

  const requestedValue = getDeclaredExchangeValue(requestedProduct);
  const offeredValue = selectedProduct
    ? getDeclaredExchangeValue(selectedProduct)
    : 0;
  const commission = calculateExchangeCommission(requestedValue, offeredValue);
  const valueDiff = Math.abs(requestedValue - offeredValue);
  const maxValue = Math.max(requestedValue, offeredValue, 1);

  const requestedCategory =
    categories.find((category) => category.id === requestedProduct.categoryId)
      ?.name[locale] ?? "-";
  const selectedCategory = selectedProduct
    ? categories.find((category) => category.id === selectedProduct.categoryId)
        ?.name[locale] ?? "-"
    : "-";

  const conditionLabel = (condition: Product["condition"]) =>
    ({
      new: t.product.new,
      like_new: t.product.like_new,
      good: t.product.good,
      fair: t.product.fair,
    })[condition];

  const listingLabel = (listingType: Product["listingType"]) =>
    ({
      sale: t.product.sale,
      exchange: t.product.exchange,
      both: t.product.both,
    })[listingType];

  const selectionError =
    hasAttemptedSend && !selectedProduct ? t.exchange.validation.selectProduct : null;
  const valueError =
    hasAttemptedSend && selectedProduct && (!requestedValue || !offeredValue)
      ? t.exchange.validation.missingValues
      : null;
  const validationErrors = [selectionError, valueError].filter(
    (error): error is string => Boolean(error),
  );

  const differenceText = !selectedProduct
    ? "-"
    : requestedValue === offeredValue
      ? t.exchange.values.equal
      : requestedValue > offeredValue
        ? formatTemplate(t.exchange.values.requestedHigher, {
            amount: formatDJF(valueDiff),
          })
        : formatTemplate(t.exchange.values.yoursHigher, {
            amount: formatDJF(valueDiff),
          });

  function handleSelect(value: string) {
    setSelectedId(value);
    setHasAttemptedSend(false);
  }

  function handleClearSelection() {
    setSelectedId("");
    setHasAttemptedSend(false);
  }

  function handleSendClick() {
    setHasAttemptedSend(true);
    if (!selectedProduct) {
      document.getElementById("exchange-product-select")?.focus();
      return;
    }
    if (!requestedValue || !offeredValue) return;
    setShowConfirm(true);
  }

  function handleConfirmSend() {
    setShowConfirm(false);
    setProposalStatus("pending");
    setShowSuccess(true);
  }

  return (
    <main className="section-space">
      <div className="container-page min-w-0">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-text-muted"
        >
          <Link href="/" className="transition hover:text-primary">
            {t.nav.home}
          </Link>
          <ChevronRight size={14} className="rtl:rotate-180" aria-hidden="true" />
          <Link href="/marketplace" className="transition hover:text-primary">
            {t.nav.marketplace}
          </Link>
          <ChevronRight size={14} className="rtl:rotate-180" aria-hidden="true" />
          <Link
            href={`/products/${requestedProduct.slug}`}
            className="max-w-[180px] truncate transition hover:text-primary sm:max-w-xs"
          >
            {requestedProduct.title[locale]}
          </Link>
          <ChevronRight size={14} className="rtl:rotate-180" aria-hidden="true" />
          <span className="font-medium text-text">{t.exchange.breadcrumb}</span>
        </nav>

        <div className="mt-6">
          <Link
            href={`/products/${requestedProduct.slug}`}
            className="inline-flex items-center gap-2 text-sm font-medium text-text-muted transition hover:text-primary"
          >
            <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
            {t.exchange.backToProduct}
          </Link>
        </div>

        <header className="mt-5 max-w-3xl">
          <p className="text-sm font-medium text-primary">{t.brand}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {t.exchange.title}
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-muted sm:text-base">
            {t.exchange.subtitle}
          </p>
          <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-text-soft">
            <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{t.exchange.prototypeNote}</span>
          </p>
        </header>

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-6">
            <section className="card-base min-w-0 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-text">
                    {t.exchange.requested.title}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-text-muted">
                    {t.exchange.requested.subtitle}
                  </p>
                </div>
                <Badge tone={requestedProduct.listingType === "exchange" ? "accent" : "primary"}>
                  {listingLabel(requestedProduct.listingType)}
                </Badge>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-[160px_minmax(0,1fr)]">
                <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-alt">
                  <Image
                    src={requestedProduct.images[0]}
                    alt={requestedProduct.title[locale]}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 160px"
                  />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-semibold text-text">
                    {requestedProduct.title[locale]}
                  </h3>
                  {requestedProduct.brand && (
                    <p className="mt-1 text-sm text-text-muted">{requestedProduct.brand}</p>
                  )}
                  <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <InfoRow label={t.detail.category} value={requestedCategory} />
                    <InfoRow
                      label={t.detail.condition}
                      value={conditionLabel(requestedProduct.condition)}
                    />
                    <InfoRow label={t.detail.size} value={requestedProduct.size} />
                    {requestedProduct.color && (
                      <InfoRow label={t.detail.color} value={requestedProduct.color[locale]} />
                    )}
                    <InfoRow
                      label={t.detail.sellerTitle}
                      value={requestedProduct.seller.name}
                    />
                    <InfoRow
                      label={t.exchange.comparison.value}
                      value={formatDJF(requestedValue)}
                    />
                  </dl>
                </div>
              </div>
            </section>

            <section className="card-base min-w-0 p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-text">
                {t.exchange.yours.title}
              </h2>
              <p className="mt-1 text-xs leading-5 text-text-muted">
                {t.exchange.yours.subtitle}
              </p>

              {availableProducts.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-border bg-surface-alt/40 p-6 text-center">
                  <p className="font-medium text-text">{t.exchange.yours.emptyTitle}</p>
                  <p className="mt-2 text-sm leading-6 text-text-muted">
                    {t.exchange.yours.emptyBody}
                  </p>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="exchange-product-select"
                      className="block text-sm font-medium text-text"
                    >
                      {t.exchange.yours.selectLabel}
                    </label>
                    <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                      <select
                        id="exchange-product-select"
                        value={selectedId}
                        onChange={(event) => handleSelect(event.target.value)}
                        aria-invalid={Boolean(selectionError)}
                        aria-describedby={selectionError ? "exchange-select-error" : undefined}
                        className={`h-11 w-full min-w-0 rounded-xl border bg-surface px-3 text-sm text-text transition focus:border-primary/30 focus:ring-4 focus:ring-ring ${
                          selectionError ? "border-danger" : "border-border"
                        }`}
                      >
                        <option value="">{t.exchange.yours.selectPlaceholder}</option>
                        {availableProducts.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.title[locale]} — {formatDJF(getDeclaredExchangeValue(product))}
                          </option>
                        ))}
                      </select>
                      {selectedProduct && (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={handleClearSelection}
                          className="sm:w-auto"
                        >
                          <X size={16} aria-hidden="true" />
                          {t.exchange.yours.clear}
                        </Button>
                      )}
                    </div>
                    {selectionError && (
                      <p
                        id="exchange-select-error"
                        role="alert"
                        className="mt-2 text-xs font-medium text-danger"
                      >
                        {selectionError}
                      </p>
                    )}
                  </div>

                  {selectedProduct ? (
                    <div className="rounded-2xl border border-primary/15 bg-primary/5 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm font-medium text-primary">
                          {t.exchange.yours.selected}
                        </p>
                        <Badge tone="primary">{listingLabel(selectedProduct.listingType)}</Badge>
                      </div>
                      <div className="mt-4 grid gap-4 sm:grid-cols-[120px_minmax(0,1fr)]">
                        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-alt">
                          <Image
                            src={selectedProduct.images[0]}
                            alt={selectedProduct.title[locale]}
                            fill
                            className="object-cover"
                            sizes="120px"
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-lg font-semibold text-text">
                            {selectedProduct.title[locale]}
                          </h3>
                          <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                            <InfoRow label={t.detail.category} value={selectedCategory} />
                            <InfoRow
                              label={t.detail.condition}
                              value={conditionLabel(selectedProduct.condition)}
                            />
                            <InfoRow label={t.detail.size} value={selectedProduct.size} />
                            <InfoRow
                              label={t.exchange.comparison.value}
                              value={formatDJF(offeredValue)}
                            />
                          </dl>
                          <p className="mt-3 text-xs text-text-muted">
                            {t.detail.sellerTitle}: {currentUser.name}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-text-muted">{t.exchange.yours.selectPlaceholder}</p>
                  )}
                </div>
              )}
            </section>

            <section className="card-base min-w-0 p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-text">
                {t.exchange.comparison.title}
              </h2>
              <p className="mt-1 text-xs leading-5 text-text-muted">
                {t.exchange.comparison.subtitle}
              </p>

              <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-stretch">
                <article className="min-w-0 rounded-2xl border border-border bg-surface p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                    {t.exchange.comparison.requested}
                  </p>
                  <div className="mt-3 flex gap-3">
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                      <Image
                        src={requestedProduct.images[0]}
                        alt={requestedProduct.title[locale]}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-text">{requestedProduct.title[locale]}</p>
                      <p className="mt-1 text-xs text-text-muted">
                        {conditionLabel(requestedProduct.condition)} · {requestedProduct.size}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-primary">
                        {formatDJF(requestedValue)}
                      </p>
                    </div>
                  </div>
                </article>

                <div className="flex items-center justify-center">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-sm">
                    <ArrowLeftRight size={20} aria-hidden="true" />
                    <span className="sr-only">{t.exchange.comparison.vs}</span>
                  </div>
                </div>

                <article className="min-w-0 rounded-2xl border border-border bg-surface p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-accent-text">
                    {t.exchange.comparison.yours}
                  </p>
                  {selectedProduct ? (
                    <div className="mt-3 flex gap-3">
                      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                        <Image
                          src={selectedProduct.images[0]}
                          alt={selectedProduct.title[locale]}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-text">{selectedProduct.title[locale]}</p>
                        <p className="mt-1 text-xs text-text-muted">
                          {conditionLabel(selectedProduct.condition)} · {selectedProduct.size}
                        </p>
                        <p className="mt-2 text-sm font-semibold text-accent-text">
                          {formatDJF(offeredValue)}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex min-h-[96px] items-center justify-center rounded-xl border border-dashed border-border bg-surface-alt/40 px-4 text-center text-sm text-text-muted">
                      {t.exchange.yours.selectPlaceholder}
                    </div>
                  )}
                </article>
              </div>
            </section>

            <section className="card-base min-w-0 p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-text">
                {t.exchange.values.title}
              </h2>
              <p className="mt-1 text-xs leading-5 text-text-muted">
                {t.exchange.values.subtitle}
              </p>

              <div className="mt-5 space-y-4">
                <ValueBar
                  label={t.exchange.values.requested}
                  value={requestedValue}
                  max={maxValue}
                  tone="primary"
                />
                <ValueBar
                  label={t.exchange.values.yours}
                  value={selectedProduct ? offeredValue : 0}
                  max={maxValue}
                  tone="accent"
                />
              </div>

              <div className="mt-5 rounded-2xl bg-surface-alt p-4">
                <p className="text-xs text-text-muted">{t.exchange.values.difference}</p>
                <p className="mt-1 text-sm font-medium text-text">{differenceText}</p>
                <p className="mt-2 text-xs leading-5 text-text-muted">
                  {t.exchange.values.noCash}
                </p>
              </div>
            </section>

            <section className="card-base min-w-0 p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-text">
                {t.exchange.commission.title}
              </h2>
              <p className="mt-1 text-xs leading-5 text-text-muted">
                {t.exchange.commission.subtitle}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-surface-alt p-4">
                  <p className="text-xs text-text-muted">{t.exchange.commission.requested}</p>
                  <p className="mt-1 font-display text-xl font-semibold text-text">
                    {formatDJF(commission.commissionA)}
                  </p>
                </div>
                <div className="rounded-2xl bg-surface-alt p-4">
                  <p className="text-xs text-text-muted">{t.exchange.commission.yours}</p>
                  <p className="mt-1 font-display text-xl font-semibold text-text">
                    {selectedProduct ? formatDJF(commission.commissionB) : "—"}
                  </p>
                </div>
                <div className="rounded-2xl bg-primary-soft p-4">
                  <p className="text-xs text-primary">{t.exchange.commission.total}</p>
                  <p className="mt-1 font-display text-xl font-semibold text-primary">
                    {selectedProduct ? formatDJF(commission.total) : "—"}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-1 text-xs leading-5 text-text-muted">
                <p>{t.exchange.commission.formulaA}</p>
                <p>{t.exchange.commission.formulaB}</p>
                <p>{t.exchange.commission.rounding}</p>
              </div>
              <p className="mt-3 rounded-xl border border-border bg-surface px-3 py-2 text-xs leading-5 text-text-muted">
                {t.exchange.commission.disclaimer}
              </p>
            </section>

            <section className="card-base min-w-0 p-5 sm:p-6">
              <h2 className="font-display text-lg font-semibold text-text">
                {t.exchange.message.title}
              </h2>
              <p className="mt-1 text-xs leading-5 text-text-muted">
                {t.exchange.message.subtitle}
              </p>

              <label
                htmlFor="exchange-message"
                className="mt-5 block text-sm font-medium text-text"
              >
                {t.exchange.message.label}
              </label>
              <textarea
                id="exchange-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={4}
                maxLength={500}
                placeholder={t.exchange.message.placeholder}
                className="mt-2 w-full min-w-0 resize-y rounded-xl border border-border bg-surface px-3 py-3 text-sm leading-6 text-text transition focus:border-primary/30 focus:ring-4 focus:ring-ring"
              />
              <p className="mt-2 text-xs leading-5 text-text-muted">
                {t.exchange.message.hint}
              </p>
            </section>
          </div>

          <aside className="min-w-0 xl:sticky xl:top-24 xl:self-start">
            <div className="card-base min-w-0 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-text">
                  {t.exchange.review.title}
                </h2>
                <ExchangeStatusBadge status={proposalStatus} />
              </div>
              <p className="mt-1 text-xs leading-5 text-text-muted">
                {t.exchange.review.subtitle}
              </p>

              <dl className="mt-5 space-y-4 text-sm">
                <div>
                  <dt className="text-xs text-text-muted">{t.exchange.review.requestedProduct}</dt>
                  <dd className="mt-1 font-medium text-text">{requestedProduct.title[locale]}</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-muted">{t.exchange.review.yourProduct}</dt>
                  <dd className="mt-1 font-medium text-text">
                    {selectedProduct?.title[locale] ?? t.exchange.yours.selectPlaceholder}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-surface-alt p-3">
                  <div>
                    <dt className="text-xs text-text-muted">{t.exchange.values.requested}</dt>
                    <dd className="mt-1 font-semibold text-text">{formatDJF(requestedValue)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-text-muted">{t.exchange.values.yours}</dt>
                    <dd className="mt-1 font-semibold text-text">
                      {selectedProduct ? formatDJF(offeredValue) : "—"}
                    </dd>
                  </div>
                </div>
                <div>
                  <dt className="text-xs text-text-muted">{t.exchange.review.valueDifference}</dt>
                  <dd className="mt-1 text-sm text-text">{differenceText}</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-muted">{t.exchange.review.commissionBreakdown}</dt>
                  <dd className="mt-2 space-y-1 text-xs text-text-muted">
                    <div className="flex justify-between gap-3">
                      <span>{t.exchange.commission.requested}</span>
                      <span className="font-medium text-text">{formatDJF(commission.commissionA)}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span>{t.exchange.commission.yours}</span>
                      <span className="font-medium text-text">
                        {selectedProduct ? formatDJF(commission.commissionB) : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3 border-t border-border pt-1 text-sm">
                      <span className="font-medium text-text">{t.exchange.commission.total}</span>
                      <span className="font-semibold text-primary">
                        {selectedProduct ? formatDJF(commission.total) : "—"}
                      </span>
                    </div>
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-2 text-xs text-text-muted">
                    <MessageSquareText size={14} aria-hidden="true" />
                    {t.exchange.review.message}
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-text-muted">
                    {message.trim() ? message : t.exchange.review.noMessage}
                  </dd>
                </div>
              </dl>

              {validationErrors.length > 0 && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-danger/30 bg-danger/5 p-3 text-danger"
                >
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <AlertCircle size={16} aria-hidden="true" />
                    {t.exchange.validation.summaryTitle}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 ps-5 text-xs">
                    {validationErrors.map((error) => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}

              <Button
                type="button"
                size="lg"
                className="mt-6 w-full"
                onClick={handleSendClick}
                disabled={availableProducts.length === 0}
              >
                <CheckCircle2 size={17} aria-hidden="true" />
                {t.exchange.actions.send}
              </Button>
              <p className="mt-3 text-center text-xs leading-5 text-text-muted">
                {t.exchange.actions.sendingNote}
              </p>
            </div>
          </aside>
        </div>
      </div>

      {showConfirm && selectedProduct && (
        <ExchangeConfirmDialog
          onCancel={() => setShowConfirm(false)}
          onConfirm={handleConfirmSend}
        />
      )}

      {showSuccess && (
        <ExchangeSuccessDialog
          requestedProductSlug={requestedProduct.slug}
          onClose={() => setShowSuccess(false)}
        />
      )}
    </main>
  );
}
