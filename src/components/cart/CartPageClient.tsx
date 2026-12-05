"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDJF } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import {
  isSecondHand,
  lineSubtotal,
  type CartErrorCode,
} from "@/lib/cart/rules";
import {
  calculateShippingFee,
  grandTotal,
  sellerCount,
} from "@/lib/cart/shipping";

export function CartPageClient() {
  const { locale, t } = useI18n();
  const {
    items,
    totalQuantity,
    subtotalDJF,
    discountDJF,
    totalAfterDiscountDJF,
    appliedCoupon,
    hydrated,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [confirmClear, setConfirmClear] = useState(false);
  const [errorCode, setErrorCode] = useState<CartErrorCode | null>(null);
  const [couponCode, setCouponCode] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<
    { type: "success" | "error"; message: string } | null
  >(null);

  const sellers = sellerCount(items.map((item) => item.sellerId));
  const estimatedShipping =
    items.length > 0 ? calculateShippingFee("PARTNER_COURIER", sellers) : 0;
  const estimatedTotal = grandTotal(totalAfterDiscountDJF, estimatedShipping);

  function handleQuantityChange(productId: string, nextQty: number) {
    const res = updateQuantity(productId, nextQty);
    if (!res.ok) {
      setErrorCode(res.error);
    } else {
      setErrorCode(null);
    }
  }

  function handleApplyCoupon() {
    const result = applyCoupon(couponCode);
    if (result.ok) {
      const normalized = couponCode.trim().toUpperCase();
      setCouponFeedback({
        type: "success",
        message: t.cart.coupon.applied.replace("{code}", normalized),
      });
      setCouponCode("");
    } else {
      setCouponFeedback({
        type: "error",
        message: t.cart.coupon.errors[result.error],
      });
    }
  }

  function handleRemoveCoupon() {
    removeCoupon();
    setCouponCode("");
    setCouponFeedback({ type: "success", message: t.cart.coupon.removed });
  }

  if (!hydrated) {
    return (
      <main className="section-space">
        <div className="container-page">
          <div className="h-10 w-48 animate-pulse rounded-xl bg-surface-alt" />
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="h-64 animate-pulse rounded-2xl bg-surface-alt" />
            <div className="h-64 animate-pulse rounded-2xl bg-surface-alt" />
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="section-space">
        <div className="container-page">
          <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <ShoppingBag size={26} aria-hidden="true" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-semibold text-text">
              {t.cart.emptyTitle}
            </h1>
            <p className="mt-2 text-sm leading-6 text-text-muted">
              {t.cart.emptyBody}
            </p>
            <div className="mt-6">
              <Link
                href="/marketplace"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-white shadow-sm transition hover:bg-primary-hover"
              >
                {t.cart.exploreMarketplace}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="section-space">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:text-primary-hover"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {t.cart.continueShopping}
            </Link>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text">
              {t.cart.title}
            </h1>
            <p className="mt-1 text-sm text-text-muted">{t.cart.subtitle}</p>
          </div>

          <Button
            type="button"
            variant="ghost"
            onClick={() => setConfirmClear(true)}
            className="text-danger hover:bg-danger/10 hover:text-danger"
          >
            <Trash2 size={16} aria-hidden="true" />
            {t.cart.clearCart}
          </Button>
        </div>

        {errorCode && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
          >
            {t.cart.errors[errorCode] ?? t.cart.errors.unavailable}
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <ul className="space-y-4">
            {items.map((item) => {
              const secondHand = isSecondHand(item.condition);
              const conditionLabel = t.product[item.condition];
              const itemSubtotal = lineSubtotal(item.unitPrice, item.quantity);

              return (
                <li
                  key={item.id}
                  className="card-base flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                    <Image
                      src={item.productImage}
                      alt={item.productTitle[locale]}
                      fill
                      className="object-cover"
                      sizes="96px"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="truncate font-display text-base font-semibold text-text">
                          {item.productTitle[locale]}
                        </h2>
                        <p className="mt-1 text-xs text-text-muted">
                          {t.cart.seller}:{" "}
                          <span className="font-medium text-text">
                            {item.sellerName}
                          </span>
                        </p>
                      </div>
                      <Badge>{conditionLabel}</Badge>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-text-muted">
                          {t.cart.unitPrice}
                        </p>
                        <p className="text-sm font-semibold text-text">
                          {formatDJF(item.unitPrice)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="inline-flex items-center gap-1 rounded-full border border-border bg-surface-alt px-2 py-1">
                          <button
                            type="button"
                            disabled={secondHand || item.quantity <= 1}
                            onClick={() =>
                              handleQuantityChange(
                                item.productId,
                                item.quantity - 1,
                              )
                            }
                            aria-label={t.cart.decreaseQty}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-text-muted transition hover:bg-surface hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span className="min-w-[1.5rem] text-center text-sm font-semibold text-text">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={
                              secondHand ||
                              item.quantity >= item.availableQuantity
                            }
                            onClick={() =>
                              handleQuantityChange(
                                item.productId,
                                item.quantity + 1,
                              )
                            }
                            aria-label={t.cart.increaseQty}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-text-muted transition hover:bg-surface hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="text-end">
                        <p className="text-xs text-text-muted">
                          {t.cart.subtotal}
                        </p>
                        <p className="font-display text-base font-semibold text-primary">
                          {formatDJF(itemSubtotal)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                      <p className="text-xs text-text-soft">
                        {secondHand
                          ? t.cart.secondHandNote
                          : t.cart.stockLimit.replace(
                              "{count}",
                              String(item.availableQuantity),
                            )}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-danger transition hover:opacity-80"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        {t.cart.remove}
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="card-base p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-semibold text-text">
              {t.cart.summaryTitle}
            </h2>

            <div className="mt-5 rounded-2xl border border-border bg-surface-alt p-4">
              <p className="text-sm font-medium text-text">{t.cart.coupon.title}</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value);
                    if (couponFeedback?.type === "error") setCouponFeedback(null);
                  }}
                  placeholder={t.cart.coupon.placeholder}
                  className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 text-sm text-text outline-none transition focus:border-primary"
                  aria-label={t.cart.coupon.title}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleApplyCoupon}
                  disabled={!couponCode.trim()}
                >
                  {t.cart.coupon.apply}
                </Button>
              </div>
              {appliedCoupon && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-surface px-3 py-2 text-sm">
                  <span className="font-medium text-text">{appliedCoupon.code}</span>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-xs font-medium text-danger transition hover:opacity-80"
                  >
                    {t.cart.coupon.remove}
                  </button>
                </div>
              )}
              {couponFeedback && (
                <p
                  role="status"
                  className={`mt-2 text-xs font-medium ${
                    couponFeedback.type === "success" ? "text-emerald-600" : "text-danger"
                  }`}
                >
                  {couponFeedback.message}
                </p>
              )}
            </div>

            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">{t.cart.totalItems}</dt>
                <dd className="font-medium text-text">{totalQuantity}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">{t.cart.productsSubtotal}</dt>
                <dd className="font-medium text-text">
                  {formatDJF(subtotalDJF)}
                </dd>
              </div>
              {discountDJF > 0 && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-text-muted">{t.cart.coupon.discount}</dt>
                  <dd className="font-medium text-emerald-600">
                    -{formatDJF(discountDJF)}
                  </dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">{t.cart.estimatedDelivery}</dt>
                <dd className="font-medium text-text">
                  {formatDJF(estimatedShipping)}
                </dd>
              </div>
              <div className="border-t border-border pt-3 flex items-center justify-between gap-3">
                <dt className="font-display text-base font-semibold text-text">
                  {t.cart.grandTotal}
                </dt>
                <dd className="font-display text-xl font-semibold text-primary">
                  {formatDJF(estimatedTotal)}
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-xs leading-5 text-text-soft">
              {t.checkout.noCommissionNote}
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <Link
                href="/checkout"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-white shadow-sm transition hover:bg-primary-hover"
              >
                {t.cart.proceedToCheckout}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                href="/marketplace"
                className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-surface px-5 text-sm font-medium text-text transition hover:bg-surface-alt"
              >
                {t.cart.continueShopping}
              </Link>
            </div>
          </aside>
        </div>
      </div>

      {confirmClear && (
        <DashboardConfirmDialog
          title={t.cart.clearConfirmTitle}
          body={t.cart.clearConfirmBody}
          confirmLabel={t.cart.clearConfirmAction}
          cancelLabel={t.cart.clearCancelAction}
          tone="danger"
          onConfirm={() => {
            clearCart();
            setConfirmClear(false);
          }}
          onCancel={() => setConfirmClear(false)}
        />
      )}
    </main>
  );
}
