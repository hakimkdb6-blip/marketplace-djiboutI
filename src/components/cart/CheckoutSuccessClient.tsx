"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Package,
  ShoppingBag,
} from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { useOrders } from "@/components/dashboard/orders/OrdersContext";
import { Badge } from "@/components/ui/Badge";
import { formatDJF } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { OrderPaymentStatus, PaymentMethod } from "@/types";

export function CheckoutSuccessClient() {
  const { locale, t } = useI18n();
  const { lastReceipt, hydrated } = useCart();
  const { orders } = useOrders();

  if (!hydrated) {
    return (
      <main className="section-space">
        <div className="container-page">
          <div className="mx-auto max-w-3xl space-y-6">
            <div className="h-32 animate-pulse rounded-3xl bg-surface-alt" />
            <div className="h-64 animate-pulse rounded-3xl bg-surface-alt" />
          </div>
        </div>
      </main>
    );
  }

  const createdOrders = lastReceipt
    ? orders.filter((o) => lastReceipt.orderIds.includes(o.id))
    : [];

  if (!lastReceipt || createdOrders.length === 0) {
    return (
      <main className="section-space">
        <div className="container-page">
          <div className="mx-auto max-w-lg rounded-3xl border border-dashed border-border bg-surface p-10 text-center">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <ShoppingBag size={26} aria-hidden="true" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-semibold text-text">
              {t.checkout.success.noOrderTitle}
            </h1>
            <p className="mt-2 text-sm leading-6 text-text-muted">
              {t.checkout.success.noOrderBody}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/marketplace"
                className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white transition hover:bg-primary-hover"
              >
                {t.cart.exploreMarketplace}
              </Link>
              <Link
                href="/dashboard/orders"
                className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-surface px-5 text-sm font-medium text-text transition hover:bg-surface-alt"
              >
                {t.checkout.success.viewAllOrders}
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const allItems = createdOrders.flatMap((o) => o.items);
  const deliveryLabel =
    lastReceipt.deliveryMethod === "PARTNER_COURIER"
      ? t.checkout.partnerCourierTitle
      : t.checkout.selfArrangedTitle;

  const paymentMethodLabel = (method?: PaymentMethod) => {
    if (method === "MOBILE_MONEY") return t.checkout.payment.mobileMoney.title;
    if (method === "BANK_CARD") return t.checkout.payment.bankCard.title;
    return t.checkout.payment.cashOnDelivery.title;
  };

  const paymentStatusLabel = (status?: OrderPaymentStatus) => {
    if (status === "PAID") return t.checkout.success.paymentStatusPaid;
    if (status === "FAILED") return t.checkout.success.paymentStatusFailed;
    return t.checkout.success.paymentStatusPending;
  };

  const receiptPaymentMethod = lastReceipt.paymentMethod ?? "CASH_ON_DELIVERY";
  const receiptPaymentStatus = lastReceipt.paymentStatus ?? "PENDING";

  return (
    <main className="section-space">
      <div className="container-page">
        <div className="mx-auto max-w-3xl space-y-6">
          <section className="card-base p-6 text-center sm:p-8">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-success/10 text-success">
              <CheckCircle2 size={30} aria-hidden="true" />
            </div>
            <div className="mt-4 flex justify-center">
              <Badge tone="success">{t.checkout.success.badge}</Badge>
            </div>
            <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-text">
              {t.checkout.success.title}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-text-muted">
              {t.checkout.success.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-text-soft">
                {t.checkout.success.orderRef}:
              </span>
              {createdOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/dashboard/orders/${order.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary-soft px-3.5 py-1 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
                >
                  <Package size={14} aria-hidden="true" />
                  {order.orderNumber}
                </Link>
              ))}
            </div>
          </section>

          <section className="card-base p-6">
            <h2 className="font-display text-lg font-semibold text-text">
              {t.checkout.success.purchasedItems}
            </h2>

            <ul className="mt-4 divide-y divide-border">
              {allItems.map((item) => (
                <li
                  key={`${item.productId}-${item.unitPriceDJF}`}
                  className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                    <Image
                      src={item.image}
                      alt={item.title[locale]}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-text">
                      {item.title[locale]}
                    </p>
                    <p className="mt-0.5 text-xs text-text-muted">
                      {item.quantity} × {formatDJF(item.unitPriceDJF)}
                    </p>
                  </div>
                  <p className="font-semibold text-text">
                    {formatDJF(item.subtotalDJF)}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-6 sm:grid-cols-2">
            <section className="card-base p-6">
              <h2 className="font-display text-base font-semibold text-text">
                {t.checkout.success.customerInfo}
              </h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div>
                  <dt className="text-xs text-text-muted">{t.checkout.fullName}</dt>
                  <dd className="font-medium text-text">{lastReceipt.customer.fullName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-muted">{t.checkout.phone}</dt>
                  <dd className="font-medium text-text">{lastReceipt.customer.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-muted">{t.checkout.email}</dt>
                  <dd className="font-medium text-text">{lastReceipt.customer.email}</dd>
                </div>
                {(lastReceipt.customer.address || lastReceipt.customer.city) && (
                  <div>
                    <dt className="text-xs text-text-muted">{t.checkout.address}</dt>
                    <dd className="font-medium text-text">
                      {[lastReceipt.customer.address, lastReceipt.customer.city]
                        .filter(Boolean)
                        .join(", ")}
                    </dd>
                  </div>
                )}
                {lastReceipt.customer.instructions && (
                  <div>
                    <dt className="text-xs text-text-muted">{t.checkout.instructions}</dt>
                    <dd className="text-text-muted">{lastReceipt.customer.instructions}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="card-base p-6">
              <h2 className="font-display text-base font-semibold text-text">
                {t.checkout.success.deliveryInfo}
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-text-muted">{t.checkout.deliveryMethodLabel}</dt>
                  <dd className="font-medium text-text">{deliveryLabel}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-text-muted">{t.checkout.success.paymentMethod}</dt>
                  <dd className="font-medium text-text">{paymentMethodLabel(receiptPaymentMethod)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-text-muted">{t.checkout.success.paymentStatus}</dt>
                  <dd className="font-medium text-text">{paymentStatusLabel(receiptPaymentStatus)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-text-muted">{t.cart.productsSubtotal}</dt>
                  <dd className="font-medium text-text">{formatDJF(lastReceipt.subtotalDJF)}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-text-muted">{t.checkout.success.shippingFee}</dt>
                  <dd className="font-medium text-text">
                    {lastReceipt.shippingFeeDJF > 0
                      ? formatDJF(lastReceipt.shippingFeeDJF)
                      : t.checkout.free}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                  <dt className="font-display text-base font-semibold text-text">
                    {t.checkout.success.grandTotal}
                  </dt>
                  <dd className="font-display text-xl font-semibold text-primary">
                    {formatDJF(lastReceipt.totalDJF)}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {createdOrders[0] && (
              <Link
                href={`/dashboard/orders/${createdOrders[0].id}`}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-white shadow-sm transition hover:bg-primary-hover"
              >
                {t.checkout.success.viewOrderDetails}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            )}
            <Link
              href="/dashboard/orders"
              className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-surface px-5 text-sm font-medium text-text transition hover:bg-surface-alt"
            >
              {t.checkout.success.viewAllOrders}
            </Link>
            <Link
              href="/marketplace"
              className="inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium text-text-muted transition hover:bg-surface-alt hover:text-text"
            >
              {t.checkout.success.continueShopping}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
