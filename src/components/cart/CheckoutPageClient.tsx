"use client";

import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Handshake,
  Info,
  Loader2,
  Phone,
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
  resolvePaymentStatus,
  validateCheckout,
  type CheckoutErrorCode,
  type SimulatedPaymentOutcome,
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
  PaymentMethod,
} from "@/types";

const PAYMENT_METHODS: PaymentMethod[] = [
  "MOBILE_MONEY",
  "BANK_CARD",
  "CASH_ON_DELIVERY",
];

export function CheckoutPageClient() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const {
    items,
    subtotalDJF,
    discountDJF,
    totalAfterDiscountDJF,
    appliedCoupon,
    hydrated,
    clearCart,
    applyCoupon,
    removeCoupon,
    setLastReceipt,
  } = useCart();
  const { orders, addOrders } = useOrders();
  const submitLockRef = useRef(false);

  const [customer, setCustomer] = useState<CheckoutCustomer>({
    fullName: dashboardProfile.fullName,
    phone: dashboardProfile.phone,
    email: dashboardProfile.email,
    address: currentUserDelivery.address,
    city: currentUserDelivery.city,
    instructions: "",
  });

  const [method, setMethod] = useState<DeliveryMethod>("PARTNER_COURIER");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("MOBILE_MONEY");
  const [mobileMoneyPhone, setMobileMoneyPhone] = useState(dashboardProfile.phone);
  const [mobileMoneyConfirmed, setMobileMoneyConfirmed] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardName, setCardName] = useState(dashboardProfile.fullName);
  const [cardCvv, setCardCvv] = useState("");
  const [paymentOutcome, setPaymentOutcome] =
    useState<SimulatedPaymentOutcome>("SUCCESS");
  const [errorCode, setErrorCode] = useState<CheckoutErrorCode | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [paymentMessage, setPaymentMessage] = useState<
    "idle" | "processing" | "success" | "failure"
  >("idle");
  const [couponCode, setCouponCode] = useState("");
  const [couponFeedback, setCouponFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const sellers = sellerCount(items.map((item) => item.sellerId));
  const shippingFee = calculateShippingFee(method, sellers);
  const total = grandTotal(totalAfterDiscountDJF, shippingFee);
  const addressPreview = [customer.address.trim(), customer.city.trim()]
    .filter(Boolean)
    .join(", ");

  function clearFeedback() {
    if (errorCode) setErrorCode(null);
    if (paymentMessage === "failure") setPaymentMessage("idle");
  }

  function updateField<K extends keyof CheckoutCustomer>(
    field: K,
    value: CheckoutCustomer[K],
  ) {
    setCustomer((prev) => ({ ...prev, [field]: value }));
    clearFeedback();
  }

  function handleApplyCoupon() {
    const result = applyCoupon(couponCode);
    if (result.ok) {
      const normalized = couponCode.trim().toUpperCase();
      setCouponFeedback({ type: "success", message: t.cart.coupon.applied.replace("{code}", normalized) });
      setCouponCode("");
    } else {
      setCouponFeedback({ type: "error", message: t.cart.coupon.errors[result.error] });
    }
  }

  function handleRemoveCoupon() {
    removeCoupon();
    setCouponCode("");
    setCouponFeedback({ type: "success", message: t.cart.coupon.removed });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitLockRef.current || submitting) return;

    const err = validateCheckout({
      items,
      customer,
      method,
      paymentMethod,
      mobileMoneyPhone,
      mobileMoneyConfirmed,
      cardNumber,
      cardExpiry,
      cardName,
      cardCvv,
      paymentOutcome,
      phoneValid: isValidPhone(customer.phone),
      emailValid: isValidEmail(customer.email),
    });

    if (err) {
      setErrorCode(err);
      if (err === "paymentFailed") setPaymentMessage("failure");
      return;
    }

    submitLockRef.current = true;
    setSubmitting(true);
    setErrorCode(null);
    setPaymentMessage("processing");

    try {
      await new Promise((resolve) => setTimeout(resolve, 900));

      if (paymentMethod !== "CASH_ON_DELIVERY" && paymentOutcome === "FAILURE") {
        setPaymentMessage("failure");
        setErrorCode("paymentFailed");
        return;
      }

      const paymentStatus = resolvePaymentStatus(paymentMethod, paymentOutcome);
      const createdOrders = buildCheckoutOrders({
        items,
        customer,
        method,
        paymentMethod,
        paymentStatus,
        buyerId: currentUser.id,
        existingOrderNumbers: orders.map((o) => o.orderNumber),
        discountDJF,
        couponCode: appliedCoupon?.code,
      });

      const receipt: CheckoutReceipt = {
        id: createdOrders[0]?.orderNumber ?? `REC-${Date.now()}`,
        orderIds: createdOrders.map((o) => o.id),
        customer: { ...customer },
        deliveryMethod: method,
        paymentMethod,
        paymentStatus,
        subtotalDJF,
        discountDJF,
        couponCode: appliedCoupon?.code,
        shippingFeeDJF: shippingFee,
        totalDJF: total,
        createdAt: new Date().toISOString(),
      };

      setPaymentMessage("success");
      addOrders(createdOrders);
      setLastReceipt(receipt);
      clearCart();
      router.push("/checkout/success");
    } finally {
      setSubmitting(false);
      submitLockRef.current = false;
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

  const paymentTitle = (value: PaymentMethod) => {
    if (value === "MOBILE_MONEY") return t.checkout.payment.mobileMoney.title;
    if (value === "BANK_CARD") return t.checkout.payment.bankCard.title;
    return t.checkout.payment.cashOnDelivery.title;
  };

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

        {paymentMessage === "processing" && (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-primary/20 bg-primary-soft/40 px-4 py-3 text-sm font-medium text-primary">
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            {t.checkout.payment.processing}
          </div>
        )}
        {paymentMessage === "failure" && !errorCode && (
          <div className="mt-4 rounded-2xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
            {t.checkout.payment.failure}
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
                  <label htmlFor="checkout-fullName" className="block text-sm font-medium text-text">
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
                  <label htmlFor="checkout-phone" className="block text-sm font-medium text-text">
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
                  <label htmlFor="checkout-email" className="block text-sm font-medium text-text">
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
                  <label htmlFor="checkout-address" className="block text-sm font-medium text-text">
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
                  <label htmlFor="checkout-city" className="block text-sm font-medium text-text">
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
                  <label htmlFor="checkout-instructions" className="block text-sm font-medium text-text">
                    {t.checkout.instructions}
                  </label>
                  <textarea
                    id="checkout-instructions"
                    rows={3}
                    value={customer.instructions}
                    onChange={(e) => updateField("instructions", e.target.value)}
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
                        onChange={() => { setMethod("PARTNER_COURIER"); clearFeedback(); }}
                        className="mt-1 accent-primary"
                      />
                      <div>
                        <p className="font-display text-sm font-semibold text-text">{t.checkout.partnerCourierTitle}</p>
                        <p className="mt-1 text-xs leading-5 text-text-muted">{t.checkout.partnerCourierDesc}</p>
                      </div>
                    </div>
                    <Truck size={18} className="shrink-0 text-primary" aria-hidden="true" />
                  </div>
                  <div className="mt-4 space-y-1 border-t border-border/80 pt-3 text-xs">
                    <p className="font-semibold text-primary">
                      {t.checkout.partnerCourierFeeLabel
                        .replace("{fee}", formatDJF(calculateShippingFee("PARTNER_COURIER", sellers)))
                        .replace("{sellers}", String(sellers))}
                    </p>
                    <p className="text-text-muted">{t.checkout.partnerCourierEta}</p>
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
                        onChange={() => { setMethod("SELF_ARRANGED"); clearFeedback(); }}
                        className="mt-1 accent-primary"
                      />
                      <div>
                        <p className="font-display text-sm font-semibold text-text">{t.checkout.selfArrangedTitle}</p>
                        <p className="mt-1 text-xs leading-5 text-text-muted">{t.checkout.selfArrangedDesc}</p>
                      </div>
                    </div>
                    <Handshake size={18} className="shrink-0 text-primary" aria-hidden="true" />
                  </div>
                  <div className="mt-4 border-t border-border/80 pt-3 text-xs">
                    <p className="font-semibold text-success">{t.checkout.selfArrangedNoFee}</p>
                  </div>
                </label>
              </div>

              {method === "PARTNER_COURIER" && addressPreview && (
                <div className="mt-4 rounded-xl bg-surface-alt px-4 py-3 text-xs text-text-muted">
                  <span className="font-medium text-text">{t.checkout.deliveryAddressPreview} </span>
                  {addressPreview}
                </div>
              )}
            </section>

            <section className="card-base p-6">
              <h2 className="font-display text-lg font-semibold text-text">
                {t.checkout.paymentTitle}
              </h2>

              <div className="mt-4 grid gap-3">
                {PAYMENT_METHODS.map((value) => {
                  const selected = paymentMethod === value;
                  const Icon = value === "MOBILE_MONEY" ? Phone : value === "BANK_CARD" ? CreditCard : Banknote;
                  const desc =
                    value === "MOBILE_MONEY"
                      ? t.checkout.payment.mobileMoney.desc
                      : value === "BANK_CARD"
                        ? t.checkout.payment.bankCard.desc
                        : t.checkout.payment.cashOnDelivery.desc;
                  return (
                    <label
                      key={value}
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                        selected
                          ? "border-primary bg-primary-soft/40 ring-2 ring-primary/20"
                          : "border-border bg-surface hover:border-border-strong"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={value}
                        checked={selected}
                        onChange={() => { setPaymentMethod(value); clearFeedback(); }}
                        className="mt-1 accent-primary"
                      />
                      <Icon size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                      <div>
                        <p className="font-display text-sm font-semibold text-text">{paymentTitle(value)}</p>
                        <p className="mt-1 text-xs leading-5 text-text-muted">{desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl border border-border bg-surface-alt/40 p-4">
                {paymentMethod === "MOBILE_MONEY" && (
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="mm-phone" className="block text-sm font-medium text-text">
                        {t.checkout.payment.mobileMoney.phoneLabel}
                      </label>
                      <input
                        id="mm-phone"
                        type="tel"
                        value={mobileMoneyPhone}
                        onChange={(e) => { setMobileMoneyPhone(e.target.value); clearFeedback(); }}
                        placeholder={t.checkout.payment.mobileMoney.phonePlaceholder}
                        className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                      />
                    </div>
                    <label className="flex items-start gap-3 rounded-xl border border-border bg-surface p-3 text-sm text-text">
                      <input
                        type="checkbox"
                        checked={mobileMoneyConfirmed}
                        onChange={(e) => { setMobileMoneyConfirmed(e.target.checked); clearFeedback(); }}
                        className="mt-0.5 accent-primary"
                      />
                      <span>
                        <span className="font-medium">{t.checkout.payment.mobileMoney.confirmLabel}</span>
                        <span className="mt-1 block text-xs leading-5 text-text-muted">
                          {t.checkout.payment.mobileMoney.confirmHint}
                        </span>
                      </span>
                    </label>
                  </div>
                )}

                {paymentMethod === "BANK_CARD" && (
                  <div className="space-y-4">
                    <p className="text-xs leading-5 text-text-muted">
                      {t.checkout.payment.bankCard.securityNote}
                    </p>
                    <div>
                      <label htmlFor="card-number" className="block text-sm font-medium text-text">
                        {t.checkout.payment.bankCard.numberLabel}
                      </label>
                      <input
                        id="card-number"
                        inputMode="numeric"
                        autoComplete="off"
                        value={cardNumber}
                        onChange={(e) => { setCardNumber(e.target.value); clearFeedback(); }}
                        placeholder={t.checkout.payment.bankCard.numberPlaceholder}
                        className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                      />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="card-expiry" className="block text-sm font-medium text-text">
                          {t.checkout.payment.bankCard.expiryLabel}
                        </label>
                        <input
                          id="card-expiry"
                          inputMode="numeric"
                          autoComplete="off"
                          value={cardExpiry}
                          onChange={(e) => { setCardExpiry(e.target.value); clearFeedback(); }}
                          placeholder={t.checkout.payment.bankCard.expiryPlaceholder}
                          className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                        />
                      </div>
                      <div>
                        <label htmlFor="card-cvv" className="block text-sm font-medium text-text">
                          {t.checkout.payment.bankCard.cvvLabel}
                        </label>
                        <input
                          id="card-cvv"
                          inputMode="numeric"
                          autoComplete="off"
                          value={cardCvv}
                          onChange={(e) => { setCardCvv(e.target.value); clearFeedback(); }}
                          placeholder={t.checkout.payment.bankCard.cvvPlaceholder}
                          className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="card-name" className="block text-sm font-medium text-text">
                        {t.checkout.payment.bankCard.nameLabel}
                      </label>
                      <input
                        id="card-name"
                        type="text"
                        autoComplete="off"
                        value={cardName}
                        onChange={(e) => { setCardName(e.target.value); clearFeedback(); }}
                        placeholder={t.checkout.payment.bankCard.namePlaceholder}
                        className="mt-1.5 h-11 w-full rounded-xl border border-border bg-surface px-3.5 text-sm text-text placeholder:text-text-soft focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === "CASH_ON_DELIVERY" && (
                  <div className="rounded-xl border border-success/20 bg-success/5 p-4 text-sm text-text">
                    <p className="font-medium text-success">{t.checkout.payment.cashOnDelivery.title}</p>
                    <p className="mt-2 leading-6 text-text-muted">{t.checkout.payment.cashOnDelivery.note}</p>
                  </div>
                )}
              </div>

              {paymentMethod !== "CASH_ON_DELIVERY" && (
                <div className="mt-4">
                  <label htmlFor="payment-outcome" className="block text-xs font-medium text-text-muted">
                    {t.checkout.payment.simulationLabel}
                  </label>
                  <select
                    id="payment-outcome"
                    value={paymentOutcome}
                    onChange={(e) => {
                      setPaymentOutcome(e.target.value as SimulatedPaymentOutcome);
                      clearFeedback();
                    }}
                    className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-text focus:border-primary/40 focus:outline-none focus:ring-4 focus:ring-ring sm:w-auto"
                  >
                    <option value="SUCCESS">{t.checkout.payment.simulationSuccess}</option>
                    <option value="FAILURE">{t.checkout.payment.simulationFailure}</option>
                  </select>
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
                <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0">
                  <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-alt">
                    <Image src={item.productImage} alt={item.productTitle[locale]} fill className="object-cover" sizes="48px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-text">{item.productTitle[locale]}</p>
                    <p className="text-xs text-text-muted">{item.quantity} Ã— {formatDJF(item.unitPrice)}</p>
                  </div>
                  <p className="text-sm font-semibold text-text">{formatDJF(lineSubtotal(item.unitPrice, item.quantity))}</p>
                </li>
              ))}
            </ul>

            <div className="mt-4 rounded-2xl border border-border bg-surface-alt p-4">
              <p className="text-sm font-medium text-text">{t.cart.coupon.title}</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => { setCouponCode(e.target.value); if (couponFeedback?.type === "error") setCouponFeedback(null); }}
                  placeholder={t.cart.coupon.placeholder}
                  className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-surface px-3 text-sm text-text outline-none transition focus:border-primary"
                  aria-label={t.cart.coupon.title}
                />
                <Button type="button" variant="secondary" size="sm" onClick={handleApplyCoupon} disabled={!couponCode.trim()}>
                  {t.cart.coupon.apply}
                </Button>
              </div>
              {appliedCoupon && (
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-surface px-3 py-2 text-sm">
                  <span className="font-medium text-text">{appliedCoupon.code}</span>
                  <button type="button" onClick={handleRemoveCoupon} className="text-xs font-medium text-danger transition hover:opacity-80">
                    {t.cart.coupon.remove}
                  </button>
                </div>
              )}
              {couponFeedback && (
                <p role="status" className={`mt-2 text-xs font-medium ${couponFeedback.type === "success" ? "text-emerald-600" : "text-danger"}`}>
                  {couponFeedback.message}
                </p>
              )}
            </div>

            <dl className="mt-4 space-y-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">{t.cart.productsSubtotal}</dt>
                <dd className="font-medium text-text">{formatDJF(subtotalDJF)}</dd>
              </div>
              {discountDJF > 0 && (
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-text-muted">{t.cart.coupon.discount}</dt>
                  <dd className="font-medium text-emerald-600">-{formatDJF(discountDJF)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">{t.checkout.deliveryMethodLabel}</dt>
                <dd className="font-medium text-text">
                  {method === "PARTNER_COURIER" ? t.checkout.partnerCourierTitle : t.checkout.selfArrangedTitle}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">{t.checkout.payment.methodLabel}</dt>
                <dd className="font-medium text-text">{paymentTitle(paymentMethod)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">{t.checkout.shippingFee}</dt>
                <dd className="font-medium text-text">{shippingFee > 0 ? formatDJF(shippingFee) : t.checkout.free}</dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <dt className="font-display text-base font-semibold text-text">{t.checkout.grandTotal}</dt>
                <dd className="font-display text-xl font-semibold text-primary">{formatDJF(total)}</dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2 rounded-xl bg-surface-alt p-3 text-xs leading-5 text-text-muted">
              <p className="flex items-start gap-2">
                <Info size={14} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                <span>{t.checkout.noCommissionNote}</span>
              </p>
              <p className="flex items-start gap-2">
                <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
                <span>{t.checkout.prototypeNotice}</span>
              </p>
            </div>

            <Button type="submit" size="lg" disabled={submitting} className="mt-6 w-full">
              {submitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  {t.checkout.processingPayment}
                </span>
              ) : (
                t.checkout.confirmOrder
              )}
            </Button>
          </aside>
        </form>
      </div>
    </main>
  );
}
