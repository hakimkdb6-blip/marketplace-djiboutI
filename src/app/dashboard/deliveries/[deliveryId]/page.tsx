"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, MapPin, Phone, Truck, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { deliveries, orders, users } from "@/data/mock";
import { deliveryStatusTone, deliveryTimelineSteps } from "@/lib/delivery";
import type { DeliveryStatus } from "@/types";

export default function DashboardDeliveryDetailPage() {
  const params = useParams<{ deliveryId: string }>();
  const { t, locale } = useI18n();
  const dt = t.dashboard.deliveries;
  const delivery = useMemo(() => deliveries.find((d) => d.id === params.deliveryId), [params.deliveryId]);
  const order = useMemo(() => orders.find((o) => o.id === delivery?.orderId), [delivery]);
  const buyer = users.find((u) => u.id === delivery?.buyerId);
  const seller = users.find((u) => u.id === delivery?.sellerId);

  if (!delivery) {
    return (
      <div className="space-y-4">
        <Link href="/dashboard/deliveries" className="inline-flex items-center gap-2 text-sm text-primary hover:underline"><ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />{dt.detail.back}</Link>
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-text-muted">{dt.empty.title}</div>
      </div>
    );
  }

  const steps = deliveryTimelineSteps(delivery.deliveryMethod);
  const currentStepIndex = steps.indexOf(delivery.status);
  const isTerminalException = ["CANCELLED", "DELIVERY_FAILED", "RETURNED"].includes(delivery.status);
  const item = order?.items[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link href="/dashboard/deliveries" className="inline-flex items-center gap-2 text-sm text-primary hover:underline"><ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />{dt.detail.back}</Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-text sm:text-3xl">{dt.detail.title}</h1>
          <p className="mt-1 text-sm text-text-muted">{delivery.trackingNumber} · {order?.orderNumber ?? delivery.orderId}</p>
        </div>
        <Badge tone={deliveryStatusTone(delivery.status)} className="w-fit">{dt.status[delivery.status]}</Badge>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold text-text">{dt.detail.timeline}</h2>
            <div className="mt-5 space-y-4">
              {steps.map((step, idx) => {
                const done = !isTerminalException && currentStepIndex >= idx;
                const current = !isTerminalException && currentStepIndex === idx;
                const event = [...delivery.trackingEvents].reverse().find((e) => e.status === step) ?? delivery.trackingEvents.find((e) => e.status === step);
                const stateLabel = done ? (current ? dt.timeline.current : dt.timeline.completed) : dt.timeline.upcoming;
                return (
                  <div key={step} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${done ? "border-primary bg-primary text-white" : "border-border bg-surface-alt text-text-muted"}`}>
                        {done ? <CheckCircle2 size={16} aria-hidden="true" /> : idx + 1}
                      </span>
                      {idx < steps.length - 1 && <span className={`mt-1 h-full min-h-6 w-px ${done && !current ? "bg-primary/40" : "bg-border"}`} />}
                    </div>
                    <div className="pb-2 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className={`font-medium ${done ? "text-text" : "text-text-muted"}`}>{dt.status[step]}</p>
                        <span className={`text-[11px] rounded-full px-2 py-0.5 ${current ? "bg-primary-soft text-primary" : done ? "bg-success/10 text-success" : "bg-surface-alt text-text-muted"}`}>{stateLabel}</span>
                      </div>
                      <p className="text-xs text-text-muted mt-1">{event ? (event.description[locale] ?? event.description.fr) : "—"}{event ? ` · ${formatDate(event.createdAt, locale)}` : ""}</p>
                    </div>
                  </div>
                );
              })}
              {isTerminalException && (
                <div className="rounded-xl border border-amber-300/40 bg-amber-50/40 dark:bg-amber-900/10 p-4">
                  <p className="font-medium text-text">{dt.status[delivery.status]}</p>
                  <p className="text-sm text-text-muted mt-1">{delivery.trackingEvents[delivery.trackingEvents.length - 1]?.description[locale] ?? delivery.trackingEvents[delivery.trackingEvents.length - 1]?.description.fr}</p>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold text-text">{dt.detail.product}</h2>
            <div className="mt-4 flex items-center gap-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-alt">
                {item && <Image src={item.image} alt={item.title[locale]} fill className="object-cover" sizes="80px" />}
              </div>
              <div className="min-w-0">
                <p className="font-medium text-text">{item?.title[locale] ?? "—"}</p>
                <p className="text-sm text-text-muted">{dt.detail.order}: {order?.orderNumber ?? delivery.orderId}</p>
                <Link href={`/dashboard/orders/${delivery.orderId}`} className="text-sm text-primary hover:underline">{dt.detail.viewOrder}</Link>
              </div>
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold text-text">{dt.detail.currentStatus}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-text-muted">{dt.detail.trackingNumber}</dt><dd className="text-text font-medium">{delivery.trackingNumber}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-text-muted">{dt.list.method}</dt><dd className="text-text">{dt.method[delivery.deliveryMethod]}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-text-muted">{dt.detail.shippingFee}</dt><dd className="text-text">{formatDJF(delivery.shippingFee)}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-text-muted">{dt.detail.eta}</dt><dd className="text-text">{formatDate(delivery.estimatedDeliveryDate, locale)}</dd></div>
              {delivery.actualDeliveryDate && <div className="flex justify-between gap-3"><dt className="text-text-muted">{dt.detail.actual}</dt><dd className="text-text">{formatDate(delivery.actualDeliveryDate, locale)}</dd></div>}
            </dl>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-text"><MapPin size={18} aria-hidden="true" />{dt.detail.pickup} / {dt.detail.destination}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div><dt className="text-text-muted">{dt.detail.pickup}</dt><dd className="text-text mt-0.5">{delivery.pickupAddress}</dd></div>
              <div><dt className="text-text-muted">{dt.detail.destination}</dt><dd className="text-text mt-0.5">{delivery.deliveryAddress}</dd></div>
            </dl>
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-text"><Truck size={18} aria-hidden="true" />{dt.detail.courier}</h2>
            {delivery.courierName ? (
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-text-muted">{dt.detail.courier}</dt><dd className="text-text">{delivery.courierName}</dd></div>
                {delivery.courierPhone && <div className="flex justify-between gap-3"><dt className="text-text-muted inline-flex items-center gap-1"><Phone size={14} aria-hidden="true" />{dt.detail.courierPhone}</dt><dd className="text-text">{delivery.courierPhone}</dd></div>}
              </dl>
            ) : <p className="mt-3 text-sm text-text-muted">{dt.detail.noCourier}</p>}
          </section>

          <section className="rounded-2xl border border-border bg-surface p-5">
            <h2 className="text-lg font-semibold text-text">{dt.detail.buyer} / {dt.detail.seller}</h2>
            <div className="mt-4 space-y-3">
              {[{ label: dt.detail.buyer, person: buyer }, { label: dt.detail.seller, person: seller }].map((e) => (
                <div key={e.label} className="flex items-center gap-3 rounded-xl bg-surface-alt p-3">
                  <div className="relative h-10 w-10 overflow-hidden rounded-full bg-surface">
                    {e.person?.avatar ? <Image src={e.person.avatar} alt={e.person.name} fill className="object-cover" sizes="40px" /> : <div className="flex h-full w-full items-center justify-center"><UserRound size={16} className="text-text-muted" /></div>}
                  </div>
                  <div className="min-w-0"><p className="text-xs text-text-muted">{e.label}</p><p className="text-sm font-medium text-text truncate">{e.person?.name ?? dt.detail.notAvailable}</p></div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
