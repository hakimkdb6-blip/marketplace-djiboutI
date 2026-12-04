"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Handshake,
  Info,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useCart } from "@/components/cart/CartContext";
import { useOrders } from "@/components/dashboard/orders/OrdersContext";
import { Button } from "@/components/ui/Button";
import {
  currentUser,
  currentUserDelivery,
  dashboardProfile,
} from "@/data/mock";
import { isValidEmail, isValidPhone } from "@/lib/auth/validation";
import {
  buildCheckoutOrders,
  validateCheckout,
  type CheckoutErrorCode,
} from "@/lib/cart/checkout";
import { lineSubtotal } from "@/lib/cart/rules";
import {
  calculateShippingFee,
  grandTotal,
  sellerCount,
} from "@/lib/cart/shipping";
import { formatDJF } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type {
  CheckoutCustomer,
  CheckoutReceipt,
  DeliveryMethod,
} from "@/types";

export function CheckoutPageClient() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const { items, subtotalDJF, hydrated, clearCart, setLastReceipt } = useCart();
  const { orders, addOrders } = useOrders();

  const [customer, setCustomer] = useState<CheckoutCustomer>({
    fullName: dashboardProfile.fullName,
    phone: dashboardProfile.phone,
    email: dashboardProfile.email,
    address: currentUserDelivery.address,
    city: currentUserDelivery.city,
    instructions: "",
  });

  const [method, setMethod] = useState<DeliveryMethod>("PARTNER_COURIER");
  const [errorCode, setErrorCode] = useState<CheckoutErrorCode | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const sellers = sellerCount(items.map((item) => item.sellerId));
  const shippingFee = calculateShippingFee(method, sellers);
  const total = grandTotal(subtotalDJF, shippingFee);
  const addressPreview = [customer.address.trim(), customer.city.trim()]
    .filter(Boolean)
    .join(", ");

  function updateField<K extends keyof CheckoutCustomer>(
    field: K,
    value: CheckoutCustomer[K],
  ) {
    setCustomer((prev) => ({ ...prev, [field]: value }));
    if (errorCode) setErrorCode(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validateCheckout({
      items,
      customer,
      method,
      phoneValid: isValidPhone(customer.phone),
      emailValid: isValidEmail(customer.email),
    });

    if (err) {
      setErrorCode(err);
      return;
    }

    setSubmitting(true);
    try {
      const createdOrders = buildCheckoutOrders({
        items,
        customer,
        method,
        buyerId: currentUser.id,
        existingOrderNumbers: orders.map((o) => o.orderNumber),
      });

      const receipt: CheckoutReceipt = {
        id: createdOrders[0]?.orderNumber ?? `REC-${Date.now()}`,
        orderIds: createdOrders.map((o) => o.id),
        customer: { ...customer },
        deliveryMethod: method,
        subtotalDJF,
        shippingFeeDJF: shippingFee,
        totalDJF: total,
        createdAt: new Date().toISOString(),
      };

      addOrders(createdOrders);
      setLastReceipt(receipt);
      clearCart();
      router.push("/checkout/success");
    } finally {
      setSubmitting(false);
    }
  }

  if (!hydrated) {
    return (
      <main className="section-space">
        <div className="container-page">
          <div className="h-10 w-56 animate-pulse rounded-xl bg-surface-alt" />
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="h-96 animate-pulse rounded-2xl bg-surface-alt" />
            <div className="h-80 animate-pulse rounded-2xl bg-surface-alt" />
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
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/marketplace"
                className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white transition hover:bg-primary-hover"
              >
                {t.cart.exploreMarketplace}
              </Link>
              <Link
                href="/cart"
                className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-surface px-5 text-sm font-medium text-text transition hover:bg-surface-alt"
              >
                {t.checkout.backToCart}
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
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:text-primary-hover"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {t.checkout.backToCart}
        </Link>

        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text">
          {t.checkout.title}
        </h1>
        <p className="mt-1 text-sm text-text-muted">{t.checkout.subtitle}</p>

        {errorCode && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
          >
            {t.checkout.errors[errorCode]}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start"
        >
          <div className="space-y-6">
            <section className="card-base p-6">
              <h2 className="font-display text-lg font-semibold text-text">
                {t.checkout.customerTitle}
              </h2>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-fullName"
                    className="block text-sm font-medium text-text"
                  >
                    {t.checkout.fullName}
                  </label>
                  <input
                    id="checkout-fullName"
                    type="text"
                    required
                    value={customer.fullName}
                    onChange={(e) => updateField("fullName", e.target.value)}
                    placeholder={t.checkout.fullNamePlaceholder}
                    className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-sm font-medium text-text"
                  >
                    {t.checkout.phone}
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder={t.checkout.phonePlaceholder}
                    className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-sm font-medium text-text"
                  >
                    {t.checkout.email}
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={customer.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder={t.checkout.emailPlaceholder}
                    className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-sm font-medium text-text"
                  >
                    {t.checkout.address}
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    required={method === "PARTNER_COURIER"}
                    value={customer.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder={t.checkout.addressPlaceholder}
                    className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-sm font-medium text-text"
                  >
                    {t.checkout.city}
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required={method === "PARTNER_COURIER"}
                    value={customer.city}
                    onChange={(e) => updateField("city", e.target.value)}
                    placeholder={t.checkout.cityPlaceholder}
                    className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-instructions"
                    className="block text-sm font-medium text-text"
                  >
                    {t.checkout.instructions}
                  </label>
                  <textarea
                    id="checkout-instructions"
                    rows={3}
                    value={customer.instructions}
                    onChange={(e) =>
                      updateField("instructions", e.target.value)
                    }
                    placeholder={t.checkout.instructionsPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-border bg-surface p-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                  />
                </div>
              </div>
            </section>

            <section className="card-base p-6">
              <h2 className="font-display text-lg font-semibold text-text">
                {t.checkout.deliveryTitle}
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition ${
                    method === "PARTNER_COURIER"
                      ? "border-primary bg-primary-soft/40 ring-2 ring-primary/20"
                      : "border-border bg-surface hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value="PARTNER_COURIER"
                        checked={method === "PARTNER_COURIER"}
                        onChange={() => {
                          setMethod("PARTNER_COURIER");
                          setErrorCode(null);
                        }}
                        className="mt-1 accent-primary"
                      />
                      <div>
                        <p className="font-display text-sm font-semibold text-text">
                          {t.checkout.partnerCourierTitle}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-text-muted">
                          {t.checkout.partnerCourierDesc}
                        </p>
                      </div>
                    </div>
                    <Truck
                      size={18}
                      className="shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-4 space-y-1 border-t border-border/80 pt-3 text-xs">
                    <p className="font-semibold text-primary">
                      {t.checkout.partnerCourierFeeLabel
                        .replace(
                          "{fee}",
                          formatDJF(
                            calculateShippingFee("PARTNER_COURIER", sellers),
                          ),
                        )
                        .replace("{sellers}", String(sellers))}
                    </p>
                    <p className="text-text-muted">
                      {t.checkout.partnerCourierEta}
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition ${
                    method === "SELF_ARRANGED"
                      ? "border-primary bg-primary-soft/40 ring-2 ring-primary/20"
                      : "border-border bg-surface hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="deliveryMethod"
                        value="SELF_ARRANGED"
                        checked={method === "SELF_ARRANGED"}
                        onChange={() => {
                          setMethod("SELF_ARRANGED");
                          setErrorCode(null);
                        }}
                        className="mt-1 accent-primary"
                      />
                      <div>
                        <p className="font-display text-sm font-semibold text-text">
                          {t.checkout.selfArrangedTitle}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-text-muted">
                          {t.checkout.selfArrangedDesc}
                        </p>
                      </div>
                    </div>
                    <Handshake
                      size={18}
                      className="shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-4 border-t border-border/80 pt-3 text-xs">
                    <p className="font-semibold text-success">
                      {t.checkout.selfArrangedNoFee}
                    </p>
                  </div>
                </label>
              </div>

              {method === "PARTNER_COURIER" && addressPreview && (
                <div className="mt-4 rounded-xl bg-surface-alt px-4 py-3 text-xs text-text-muted">
                  <span className="font-medium text-text">
                    {t.checkout.deliveryAddressPreview}{" "}
                  </span>
                  {addressPreview}
                </div>
              )}
            </section>
          </div>

          <aside className="card-base p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-semibold text-text">
              {t.checkout.summaryTitle}
            </h2>

            <ul className="mt-4 divide-y divide-border">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 py-3 first:pt-0"
                >
                  <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-alt">
                    <Image
                      src={item.productImage}
                      alt={item.productTitle[locale]}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-text">
                      {item.productTitle[locale]}
                    </p>
                    <p className="text-xs text-text-muted">
                      {item.quantity} × {formatDJF(item.unitPrice)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-text">
                    {formatDJF(lineSubtotal(item.unitPrice, item.quantity))}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">{t.cart.productsSubtotal}</dt>
                <dd className="font-medium text-text">
                  {formatDJF(subtotalDJF)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">
                  {t.checkout.deliveryMethodLabel}
                </dt>
                <dd className="font-medium text-text">
                  {method === "PARTNER_COURIER"
                    ? t.checkout.partnerCourierTitle
                    : t.checkout.selfArrangedTitle}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">{t.checkout.shippingFee}</dt>
                <dd className="font-medium text-text">
                  {shippingFee > 0 ? formatDJF(shippingFee) : t.checkout.free}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <dt className="font-display text-base font-semibold text-text">
                  {t.checkout.grandTotal}
                </dt>
                <dd className="font-display text-xl font-semibold text-primary">
                  {formatDJF(total)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2 rounded-xl bg-surface-alt p-3 text-xs leading-5 text-text-muted">
              <p className="flex items-start gap-2">
                <Info
                  size={14}
                  className="mt-0.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>{t.checkout.noCommissionNote}</span>
              </p>
              <p className="flex items-start gap-2">
                <CheckCircle2
                  size={14}
                  className="mt-0.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>{t.checkout.prototypeNotice}</span>
              </p>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="mt-6 w-full"
            >
              {submitting ? t.checkout.submitting : t.checkout.confirmOrder}
            </Button>
          </aside>
        </form>
      </div>
    </main>
  );
}
