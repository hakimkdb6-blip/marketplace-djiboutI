"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Calendar, Truck, CreditCard, UserRound, CheckCircle2, XCircle, Ban, Star } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { categories, currentUser, users, getDeliveryByOrderId } from "@/data/mock";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";
import { useOrders } from "@/components/dashboard/orders/OrdersContext";
import { useReviews } from "@/components/dashboard/reviews/ReviewsContext";
import { deliveryStatusTone } from "@/lib/delivery";
import type { Order, OrderStatus } from "@/types";

type ActionType = "cancel" | "confirm" | "processing" | "ship" | "deliver";

function statusTone(status: OrderStatus): "default" | "primary" | "accent" | "success" | "muted" {
  switch (status) {
    case "DELIVERED":
      return "success";
    case "PENDING":
    case "PROCESSING":
      return "accent";
    case "CONFIRMED":
    case "SHIPPED":
      return "primary";
    case "CANCELLED":
    case "REFUNDED":
      return "muted";
    default:
      return "default";
  }
}

function getUser(userId: string) {
  return users.find((u) => u.id === userId);
}

function canCancel(order: Order, userId: string) {
  const isBuyer = order.buyerId === userId;
  return isBuyer && (order.status === "PENDING" || order.status === "CONFIRMED");
}

function canConfirm(order: Order, userId: string) {
  return order.sellerId === userId && order.status === "PENDING";
}

function canMarkProcessing(order: Order, userId: string) {
  return order.sellerId === userId && order.status === "CONFIRMED";
}

function canMarkShipped(order: Order, userId: string) {
  return order.sellerId === userId && order.status === "PROCESSING";
}

function canMarkDelivered(order: Order, userId: string) {
  const isBuyer = order.buyerId === userId;
  const isSeller = order.sellerId === userId;
  return order.status === "SHIPPED" && (isBuyer || isSeller);
}

function nextStatus(action: ActionType): OrderStatus {
  switch (action) {
    case "cancel":
      return "CANCELLED";
    case "confirm":
      return "CONFIRMED";
    case "processing":
      return "PROCESSING";
    case "ship":
      return "SHIPPED";
    case "deliver":
      return "DELIVERED";
  }
}

export default function DashboardOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { t, locale } = useI18n();
  const { orders, updateOrder } = useOrders();
  const [pendingAction, setPendingAction] = useState<ActionType | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const { hasUserReviewedOrder } = useReviews();

  const order = useMemo(() => orders.find((o) => o.id === params.id), [orders, params.id]);

  const buyer = order ? getUser(order.buyerId) : undefined;
  const seller = order ? getUser(order.sellerId) : undefined;
  const role = order ? (order.buyerId === currentUser.id ? "buyer" : order.sellerId === currentUser.id ? "seller" : null) : null;
  const delivery = order ? getDeliveryByOrderId(order.id) : undefined;

  function confirmAction() {
    if (!order || !pendingAction) return;
    const status = nextStatus(pendingAction);
    updateOrder(order.id, (o) => ({
      ...o,
      status,
      updatedAt: new Date().toISOString(),
      paymentStatus:
        pendingAction === "cancel" && o.paymentStatus === "PAID"
          ? "REFUNDED"
          : o.paymentStatus,
    }));
    setPendingAction(null);
    setMessage(t.dashboard.orders.actions.updated);
    window.setTimeout(() => setMessage(null), 2500);
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/orders" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> {t.dashboard.orders.detail.back}
        </Link>
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center">
          <p className="text-base font-medium text-text">{t.dashboard.orders.empty.title}</p>
          <p className="mt-2 text-sm text-text-muted">{t.dashboard.orders.empty.body}</p>
        </div>
      </div>
    );
  }

  const primaryItem = order.items[0];
  const category = categories.find((c) => c.id === primaryItem.categoryId);
  const statusLabel = t.dashboard.orders.status[order.status];
  const paymentStatusLabel = t.dashboard.orders.paymentStatus[order.paymentStatus];
  const deliveryMethodLabel = t.dashboard.orders.deliveryMethod[order.deliveryMethod];
  const canWriteReview = order.buyerId === currentUser.id && order.status === "DELIVERED" && !hasUserReviewedOrder(order.id, currentUser.id);

  const timelineSteps = [
    { id: "placed", label: t.dashboard.orders.timeline.placed, at: order.createdAt, done: true },
    { id: "confirmed", label: t.dashboard.orders.timeline.confirmed, at: ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"].includes(order.status) ? order.updatedAt : undefined, done: ["CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"].includes(order.status) },
    { id: "processing", label: t.dashboard.orders.timeline.processing, at: ["PROCESSING", "SHIPPED", "DELIVERED"].includes(order.status) ? order.updatedAt : undefined, done: ["PROCESSING", "SHIPPED", "DELIVERED"].includes(order.status) },
    { id: "shipped", label: t.dashboard.orders.timeline.shipped, at: ["SHIPPED", "DELIVERED"].includes(order.status) ? order.updatedAt : undefined, done: ["SHIPPED", "DELIVERED"].includes(order.status) },
    { id: "delivered", label: t.dashboard.orders.timeline.delivered, at: order.status === "DELIVERED" ? order.updatedAt : undefined, done: order.status === "DELIVERED" },
  ];

  const currentStepIndex = (() => {
    switch (order.status) {
      case "PENDING": return 0;
      case "CONFIRMED": return 1;
      case "PROCESSING": return 2;
      case "SHIPPED": return 3;
      case "DELIVERED": return 4;
      default: return -1;
    }
  })();

  const isCancelled = order.status === "CANCELLED";
  const isRefunded = order.status === "REFUNDED";

  const actionDefs: Array<{ id: ActionType; label: string; visible: boolean; variant?: "primary" | "secondary" | "ghost" }> = [
    { id: "confirm", label: t.dashboard.orders.actions.confirm, visible: canConfirm(order, currentUser.id), variant: "primary" },
    { id: "processing", label: t.dashboard.orders.status.PROCESSING, visible: canMarkProcessing(order, currentUser.id), variant: "secondary" },
    { id: "ship", label: t.dashboard.orders.actions.markShipped, visible: canMarkShipped(order, currentUser.id), variant: "secondary" },
    { id: "deliver", label: t.dashboard.orders.actions.markDelivered, visible: canMarkDelivered(order, currentUser.id), variant: "primary" },
    { id: "cancel", label: t.dashboard.orders.actions.cancel, visible: canCancel(order, currentUser.id), variant: "ghost" },
  ];
  const visibleActions = actionDefs.filter((a) => a.visible);

  const confirmCopy: Record<ActionType, { title: string; body: string }> = {
    cancel: { title: t.dashboard.orders.actions.confirmCancelTitle, body: t.dashboard.orders.actions.confirmCancelBody },
    confirm: { title: t.dashboard.orders.actions.confirmConfirmTitle, body: t.dashboard.orders.actions.confirmConfirmBody },
    processing: { title: t.dashboard.orders.actions.confirmProcessingTitle, body: t.dashboard.orders.actions.confirmProcessingBody },
    ship: { title: t.dashboard.orders.actions.confirmShipTitle, body: t.dashboard.orders.actions.confirmShipBody },
    deliver: { title: t.dashboard.orders.actions.confirmDeliverTitle, body: t.dashboard.orders.actions.confirmDeliverBody },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/dashboard/orders" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
            <ArrowLeft size={16} aria-hidden="true" /> {t.dashboard.orders.detail.back}
          </Link>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-text sm:text-3xl">{order.orderNumber}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-text-muted">
            <span className="inline-flex items-center gap-1"><Calendar size={14} aria-hidden="true" />{formatDate(order.createdAt, locale)}</span>
            <span>•</span>
            <Badge tone={statusTone(order.status)}>{statusLabel}</Badge>
            {role && <Badge tone="default">{role === "buyer" ? t.dashboard.orders.detail.buyerRole : t.dashboard.orders.detail.sellerRole}</Badge>}
          </div>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success" role="status">
          {message}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold text-text">{t.dashboard.orders.detail.productInfo}</h2>
            <div className="mt-4 space-y-4">
              {order.items.map((item) => (
                <div key={`${order.id}-${item.productId}`} className="flex flex-col gap-4 border-b border-border pb-4 last:border-b-0 last:pb-0 sm:flex-row">
                  <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-surface-alt sm:w-28">
                    <Image src={item.image} alt={item.title[locale]} fill className="object-cover" sizes="112px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-medium text-text">{item.title[locale]}</p>
                    <div className="mt-2 grid gap-2 text-sm text-text-muted sm:grid-cols-2">
                      <p><span className="text-text-muted">{t.dashboard.orders.detail.category}:</span> <span className="text-text">{category?.name[locale] ?? item.categoryId}</span></p>
                      <p><span className="text-text-muted">{t.dashboard.orders.detail.condition}:</span> <span className="text-text">{t.product[item.condition]}</span></p>
                      <p><span className="text-text-muted">{t.dashboard.orders.detail.quantity}:</span> <span className="text-text">{item.quantity}</span></p>
                      <p><span className="text-text-muted">{t.dashboard.orders.detail.unitPrice}:</span> <span className="text-text">{formatDJF(item.unitPriceDJF)}</span></p>
                    </div>
                    <p className="mt-2 text-sm font-medium text-text">{t.dashboard.orders.detail.subtotal}: {formatDJF(item.subtotalDJF)}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold text-text">{t.dashboard.orders.detail.timeline}</h2>
            <p className="mt-1 text-sm text-text-muted">{t.dashboard.orders.detail.timelineNote}</p>

            {isCancelled || isRefunded ? (
              <div className={`mt-4 rounded-xl border px-4 py-4 ${isCancelled ? "border-border bg-surface-alt" : "border-accent/20 bg-accent-soft"}`}>
                <div className="flex items-start gap-3">
                  {isCancelled ? <XCircle size={20} className="mt-0.5 text-text-muted" aria-hidden="true" /> : <Ban size={20} className="mt-0.5 text-accent-text" aria-hidden="true" />}
                  <div>
                    <p className="font-medium text-text">{isCancelled ? t.dashboard.orders.timeline.cancelledTitle : t.dashboard.orders.timeline.refundedTitle}</p>
                    <p className="mt-1 text-sm text-text-muted">{isCancelled ? t.dashboard.orders.timeline.cancelledBody : t.dashboard.orders.timeline.refundedBody}</p>
                    <p className="mt-2 text-xs text-text-muted">{formatDate(order.updatedAt, locale)}</p>
                  </div>
                </div>
              </div>
            ) : (
              <ol className="mt-5 space-y-4">
                {timelineSteps.map((step, index) => {
                  const done = step.done;
                  const current = index === currentStepIndex;
                  return (
                    <li key={step.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${done ? "border-primary bg-primary text-white" : "border-border bg-surface-alt text-text-muted"}`}>
                          {done ? <CheckCircle2 size={16} aria-hidden="true" /> : index + 1}
                        </span>
                        {index < timelineSteps.length - 1 && <span className={`mt-1 h-full min-h-6 w-px ${done ? "bg-primary/40" : "bg-border"}`} />}
                      </div>
                      <div className="pb-2">
                        <p className={`font-medium ${current || done ? "text-text" : "text-text-muted"}`}>{step.label}</p>
                        <p className="text-xs text-text-muted">
                          {done ? (step.at ? formatDate(step.at, locale) : formatDate(order.updatedAt, locale)) : current ? t.dashboard.common.loading.replace("...", "") : "—"}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold text-text">{t.dashboard.orders.detail.people}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[{ label: t.dashboard.orders.detail.buyer, person: buyer }, { label: t.dashboard.orders.detail.seller, person: seller }].map((entry) => (
                <div key={entry.label} className="rounded-xl border border-border bg-surface-alt p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{entry.label}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="relative h-11 w-11 overflow-hidden rounded-full bg-surface">
                      {entry.person?.avatar ? (
                        <Image src={entry.person.avatar} alt={entry.person.name} fill className="object-cover" sizes="44px" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center"><UserRound size={18} className="text-text-muted" /></div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-text">{entry.person?.name ?? t.dashboard.orders.detail.notAvailable}</p>
                      <p className="text-sm text-text-muted">{entry.person?.location ?? t.dashboard.orders.detail.notAvailable}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold text-text">{t.dashboard.orders.detail.priceSummary}</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3"><span className="text-text-muted">{t.dashboard.orders.detail.subtotal}</span><span className="text-text">{formatDJF(order.subtotalDJF)}</span></div>
              <div className="flex items-center justify-between gap-3"><span className="text-text-muted">{t.dashboard.orders.detail.deliveryFee}</span><span className="text-text">{formatDJF(order.deliveryFeeDJF)}</span></div>
              <div className="border-t border-border pt-3 flex items-center justify-between gap-3 font-semibold"><span className="text-text">{t.dashboard.orders.detail.total}</span><span className="text-text">{formatDJF(order.totalDJF)}</span></div>
              <p className="text-xs text-text-muted">{t.dashboard.orders.detail.currency}: DJF</p>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-text"><CreditCard size={18} aria-hidden="true" />{t.dashboard.orders.detail.paymentInfo}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.orders.detail.paymentMethod}</dt><dd className="text-right text-text">{order.paymentMethod}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.orders.detail.paymentStatus}</dt><dd><Badge tone={order.paymentStatus === "PAID" ? "success" : order.paymentStatus === "FAILED" ? "muted" : "accent"}>{paymentStatusLabel}</Badge></dd></div>
              <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.orders.detail.paymentRef}</dt><dd className="text-right text-text">{order.orderNumber}</dd></div>
            </dl>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-text"><Truck size={18} aria-hidden="true" />{t.dashboard.orders.detail.deliveryInfo}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.orders.detail.deliveryMethod}</dt><dd className="text-right text-text">{deliveryMethodLabel}</dd></div>
              {delivery && <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.deliveries.detail.currentStatus}</dt><dd><Badge tone={deliveryStatusTone(delivery.status)}>{t.dashboard.deliveries.status[delivery.status]}</Badge></dd></div>}
              <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.orders.detail.deliveryFee}</dt><dd className="text-right text-text">{formatDJF(order.deliveryFeeDJF)}</dd></div>
              {order.deliveryAddress && <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.orders.detail.deliveryAddress}</dt><dd className="text-right text-text">{order.deliveryAddress}</dd></div>}
              {order.handoffLocation && <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.orders.detail.handoffLocation}</dt><dd className="text-right text-text">{order.handoffLocation}</dd></div>}
              {order.courierName && <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.orders.detail.courier}</dt><dd className="text-right text-text">{order.courierName}</dd></div>}
              {(delivery?.trackingNumber || order.trackingReference) && <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.orders.detail.trackingRef}</dt><dd className="text-right text-text">{delivery?.trackingNumber ?? order.trackingReference}</dd></div>}
              {(delivery?.estimatedDeliveryDate || order.estimatedDeliveryDate) && <div className="flex justify-between gap-3"><dt className="text-text-muted">{t.dashboard.orders.detail.estimatedDelivery}</dt><dd className="text-right text-text">{formatDate(delivery?.estimatedDeliveryDate ?? order.estimatedDeliveryDate!, locale)}</dd></div>}
            </dl>
            {delivery && (
              <div className="mt-4">
                <Link href={`/dashboard/deliveries/${delivery.id}`} className="inline-flex w-full">
                  <Button variant="secondary" className="w-full justify-center">
                    <Truck size={16} aria-hidden="true" />
                    {t.dashboard.orders.detail.trackDelivery}
                  </Button>
                </Link>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold text-text">{t.dashboard.orders.detail.actions}</h2>
            <p className="mt-1 text-xs text-text-muted">{t.dashboard.orders.detail.simulationNote}</p>
            <div className="mt-4 flex flex-col gap-2">
              {canWriteReview && (
                <Link href={`/dashboard/reviews/write/${order.id}`} className="w-full">
                  <Button variant="primary" className="w-full justify-center gap-2">
                    <Star size={16} aria-hidden="true" />
                    {t.dashboard.reviews.actions.writeReview}
                  </Button>
                </Link>
              )}
              {visibleActions.length === 0 && !canWriteReview ? (
                <p className="text-sm text-text-muted">{t.dashboard.orders.detail.noActions}</p>
              ) : (
                visibleActions.map((action) => (
                  <Button key={action.id} variant={action.variant ?? "secondary"} className="w-full justify-center" onClick={() => setPendingAction(action.id)}>
                    {action.label}
                  </Button>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      {pendingAction && (
        <DashboardConfirmDialog
          title={confirmCopy[pendingAction].title}
          body={confirmCopy[pendingAction].body}
          confirmLabel={t.dashboard.orders.actions.confirmButton}
          cancelLabel={t.dashboard.orders.actions.back}
          tone={pendingAction === "cancel" ? "danger" : "primary"}
          onConfirm={confirmAction}
          onCancel={() => setPendingAction(null)}
        />
      )}
    </div>
  );
}
