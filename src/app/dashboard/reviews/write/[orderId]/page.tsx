"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { formatDate, formatDJF } from "@/lib/format";
import { currentUser, orders, users, products } from "@/data/mock";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StarRating } from "@/components/dashboard/reviews/StarRating";
import { useReviews } from "@/components/dashboard/reviews/ReviewsContext";

const MAX_COMMENT = 500;

export default function WriteReviewPage() {
  const params = useParams<{ orderId: string }>();
  const orderId = params.orderId;
  const { t, locale } = useI18n();
  const r = t.dashboard.reviews.write;
  const { addReview, hasUserReviewedOrder } = useReviews();

  const order = useMemo(() => orders.find((o) => o.id === orderId), [orderId]);
  const item = order?.items[0];
  const product = item ? products.find((p) => p.id === item.productId) : undefined;
  const seller = order ? users.find((u) => u.id === order.sellerId) : undefined;

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isBuyer = !!order && order.buyerId === currentUser.id;
  const isDelivered = !!order && order.status === "DELIVERED";
  const duplicate = !!order && hasUserReviewedOrder(order.id, currentUser.id);
  const canReview = !!order && isBuyer && isDelivered && !duplicate && !!product && !!seller;

  function validate() {
    const next: { rating?: string; comment?: string } = {};
    if (rating < 1 || rating > 5) next.rating = r.ratingRequired;
    const trimmed = comment.trim();
    if (!trimmed) next.comment = r.commentRequired;
    else if (trimmed.length > MAX_COMMENT) next.comment = r.commentTooLong.replace("{max}", String(MAX_COMMENT));
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    if (!canReview || !order || !product || !seller) return;
    if (!validate()) return;
    const res = addReview({
      orderId: order.id,
      reviewedUserId: seller.id,
      productId: product.id,
      rating,
      comment: comment.trim(),
    });
    if (!res.ok) {
      setSubmitError(res.error === "duplicate" ? r.duplicate : r.notDeliverable);
      return;
    }
    setSubmitted(true);
  }

  if (!order) {
    return (
      <div className="space-y-6">
        <Link href="/dashboard/reviews" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover">
          <ArrowLeft size={16} aria-hidden="true" /> {r.backToReviews}
        </Link>
        <div className="card-base p-8 text-center">
          <AlertCircle size={28} className="mx-auto text-text-muted" aria-hidden="true" />
          <p className="mt-3 font-medium text-text">{r.invalidOrder}</p>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="space-y-6">
        <div className="card-base p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 size={28} aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-semibold text-text">{r.successTitle}</h1>
          <p className="mt-2 text-sm text-text-muted">{r.successBody}</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={`/dashboard/orders/${order.id}`}><Button variant="secondary">{r.backToOrder}</Button></Link>
            <Link href="/dashboard/reviews"><Button>{r.backToReviews}</Button></Link>
          </div>
        </div>
      </div>
    );
  }

  const notEligibleReason = !isBuyer || !isDelivered ? r.notDeliverable : duplicate ? r.duplicate : null;

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/dashboard/orders/${order.id}`} className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover">
          <ArrowLeft size={16} aria-hidden="true" /> {r.backToOrder}
        </Link>
        <h1 className="mt-3 font-display text-2xl font-semibold text-text sm:text-3xl">{r.title}</h1>
        <p className="mt-1 text-sm text-text-muted">{r.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
        <div className="space-y-4">
          <div className="card-base p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-soft">{r.orderInfo}</p>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3"><span className="text-text-muted">{t.dashboard.orders.list.orderRef}</span><span className="font-medium text-text">{order.orderNumber}</span></div>
              <div className="flex justify-between gap-3"><span className="text-text-muted">{t.dashboard.orders.list.date}</span><span className="text-text">{formatDate(order.createdAt, locale)}</span></div>
              <div className="flex justify-between gap-3"><span className="text-text-muted">{t.dashboard.orders.filters.status}</span><Badge tone={order.status === "DELIVERED" ? "success" : "muted"}>{t.dashboard.orders.status[order.status]}</Badge></div>
              <div className="flex justify-between gap-3"><span className="text-text-muted">{t.dashboard.orders.list.total}</span><span className="font-medium text-text">{formatDJF(order.totalDJF)}</span></div>
            </div>
          </div>

          {product && (
            <div className="card-base p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-soft">{r.productInfo}</p>
              <div className="mt-3 flex items-center gap-3">
                <Image src={product.images[0]} alt={product.title[locale]} width={64} height={64} className="h-16 w-16 rounded-xl object-cover ring-1 ring-border" />
                <div className="min-w-0">
                  <p className="truncate font-medium text-text">{product.title[locale]}</p>
                  <p className="text-sm text-text-muted">{seller?.name ?? "—"}</p>
                  <p className="text-sm font-medium text-primary">{formatDJF(product.priceDJF)}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="card-base p-5 sm:p-6">
          {notEligibleReason ? (
            <div className="rounded-xl border border-border bg-surface-alt/40 p-5 text-center">
              <AlertCircle size={24} className="mx-auto text-text-muted" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-text">{notEligibleReason}</p>
              <div className="mt-4 flex justify-center gap-3">
                <Link href={`/dashboard/orders/${order.id}`}><Button variant="secondary" size="sm">{r.backToOrder}</Button></Link>
                <Link href="/dashboard/reviews"><Button size="sm">{r.backToReviews}</Button></Link>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate className="space-y-6">
              <div>
                <span className="block text-sm font-medium text-text">{r.ratingLabel} <span className="text-danger">*</span></span>
                <div className="mt-2">
                  <StarRating
                    value={rating}
                    onChange={(v) => { setRating(v); if (errors.rating) setErrors((p) => ({ ...p, rating: undefined })); }}
                    size={28}
                    label={r.ratingLabel}
                    getStarLabel={(n) => r.starLabel.replace("{n}", String(n))}
                  />
                </div>
                {errors.rating && <p className="mt-2 text-xs text-danger" role="alert">{errors.rating}</p>}
              </div>

              <label className="block">
                <span className="text-sm font-medium text-text">{r.commentLabel} <span className="text-danger">*</span></span>
                <textarea
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    if (errors.comment) setErrors((p) => ({ ...p, comment: undefined }));
                  }}
                  rows={5}
                  maxLength={MAX_COMMENT + 50}
                  placeholder={r.commentPlaceholder}
                  className={`mt-2 w-full rounded-xl border bg-bg px-3 py-2.5 text-sm text-text transition focus:border-primary/30 focus:outline-none focus:ring-4 focus:ring-ring ${
                    errors.comment ? "border-danger/40" : "border-border"
                  }`}
                  aria-invalid={!!errors.comment}
                />
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p className={`text-xs ${errors.comment ? "text-danger" : "text-text-muted"}`} role={errors.comment ? "alert" : undefined}>
                    {errors.comment || " "}
                  </p>
                  <p className={`text-xs ${comment.length > MAX_COMMENT ? "text-danger" : "text-text-muted"}`}>
                    {r.chars.replace("{count}", String(comment.length)).replace("{max}", String(MAX_COMMENT))}
                  </p>
                </div>
              </label>

              {submitError && (
                <div className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger" role="alert">
                  {submitError}
                </div>
              )}

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Link href={`/dashboard/orders/${order.id}`}>
                  <Button type="button" variant="secondary" className="w-full sm:w-auto">{r.backToOrder}</Button>
                </Link>
                <Button type="submit" className="w-full sm:w-auto">{r.submit}</Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
