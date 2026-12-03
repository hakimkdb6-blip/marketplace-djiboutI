"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, MessageSquareReply, Filter, PenLine } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import { currentUser, products, users, orders } from "@/data/mock";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StarRating } from "@/components/dashboard/reviews/StarRating";
import { useReviews } from "@/components/dashboard/reviews/ReviewsContext";
import type { Review } from "@/types";

type ViewFilter = "all" | "received" | "written";
type RatingFilter = "all" | "1" | "2" | "3" | "4" | "5";

function getUser(id: string) {
  return users.find((u) => u.id === id);
}
function getProduct(id: string) {
  return products.find((p) => p.id === id);
}
function getOrder(id: string) {
  return orders.find((o) => o.id === id);
}

export default function DashboardReviewsPage() {
  const { t, locale } = useI18n();
  const r = t.dashboard.reviews;
  const { reviews, addSellerResponse, getAverageRatingForUser, getRatingDistributionForUser } = useReviews();
  const [view, setView] = useState<ViewFilter>("all");
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [responseDrafts, setResponseDrafts] = useState<Record<string, string>>({});
  const [responseErrors, setResponseErrors] = useState<Record<string, string>>({});
  const [responseSuccess, setResponseSuccess] = useState<Record<string, boolean>>({});

  const myId = currentUser.id;
  const receivedAll = useMemo(
    () => reviews.filter((rv) => rv.reviewedUserId === myId && rv.status === "PUBLISHED"),
    [reviews, myId]
  );
  const writtenAll = useMemo(() => reviews.filter((rv) => rv.reviewerId === myId), [reviews, myId]);

  const { average, count } = useMemo(() => getAverageRatingForUser(myId), [getAverageRatingForUser, myId]);
  const distribution = useMemo(() => getRatingDistributionForUser(myId), [getRatingDistributionForUser, myId]);

  const filtered = useMemo(() => {
    let list: Review[] = [];
    if (view === "received") list = [...receivedAll];
    else if (view === "written") list = [...writtenAll];
    else {
      const seen = new Set<string>();
      list = [...receivedAll, ...writtenAll].filter((rv) => {
        if (seen.has(rv.id)) return false;
        seen.add(rv.id);
        return true;
      });
    }
    if (ratingFilter !== "all") {
      const rf = Number(ratingFilter);
      list = list.filter((rv) => rv.rating === rf);
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [view, ratingFilter, receivedAll, writtenAll]);

  const viewFilters: { id: ViewFilter; label: string }[] = [
    { id: "all", label: r.filters.all },
    { id: "received", label: r.filters.received },
    { id: "written", label: r.filters.written },
  ];

  function handleResponseSubmit(reviewId: string) {
    const draft = (responseDrafts[reviewId] ?? "").trim();
    if (!draft) {
      setResponseErrors((p) => ({ ...p, [reviewId]: r.card.responseError }));
      return;
    }
    const res = addSellerResponse(reviewId, draft);
    if (!res.ok) {
      setResponseErrors((p) => ({ ...p, [reviewId]: r.card.responseError }));
      return;
    }
    setResponseErrors((p) => ({ ...p, [reviewId]: "" }));
    setResponseSuccess((p) => ({ ...p, [reviewId]: true }));
    setResponseDrafts((p) => ({ ...p, [reviewId]: "" }));
  }

  const maxDist = Math.max(1, ...([5, 4, 3, 2, 1] as const).map((k) => distribution[k]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-text sm:text-3xl">{r.title}</h1>
          <p className="mt-1 text-sm text-text-muted">{r.subtitle}</p>
        </div>
        <Link href="/dashboard/orders">
          <Button variant="secondary" size="sm">
            <PenLine size={16} aria-hidden="true" />
            {r.actions.writeReview}
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,280px)_1fr]">
        <div className="card-base p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-soft">{r.summary.average}</p>
          <div className="mt-2 flex items-end gap-3">
            <span className="font-display text-4xl font-semibold text-text">{count > 0 ? average.toFixed(1) : "—"}</span>
            <div className="pb-1">
              <StarRating value={Math.round(average)} readOnly size={18} label={r.summary.average} />
              <p className="mt-1 text-xs text-text-muted">{count} {r.summary.total.toLowerCase()}</p>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-soft">{r.summary.distribution}</p>
            {([5, 4, 3, 2, 1] as const).map((star) => (
              <div key={star} className="flex items-center gap-2 text-xs">
                <span className="w-6 text-text-muted">{star}★</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-alt">
                  <div
                    className="h-full rounded-full bg-amber-400"
                    style={{ width: `${(distribution[star] / maxDist) * 100}%` }}
                  />
                </div>
                <span className="w-6 text-right text-text-muted">{distribution[star]}</span>
              </div>
            ))}
          </div>
          {count === 0 && <p className="mt-4 text-sm text-text-muted">{r.summary.noReviewsYet}</p>}
        </div>

        <div className="card-base p-4 sm:p-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label={r.filters.all}>
                {viewFilters.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={view === f.id}
                    onClick={() => setView(f.id)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      view === f.id ? "bg-primary text-white" : "bg-surface-alt text-text-muted hover:text-text"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <label className="flex items-center gap-2 text-sm text-text-muted">
                <Filter size={15} aria-hidden="true" />
                <span className="sr-only">{r.filters.rating}</span>
                <select
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value as RatingFilter)}
                  className="h-10 rounded-xl border border-border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:outline-none focus:ring-4 focus:ring-ring"
                >
                  <option value="all">{r.filters.allRatings}</option>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={String(n)}>{n} ★</option>
                  ))}
                </select>
              </label>
            </div>

            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-surface-alt text-text-muted">
                  <Star size={28} aria-hidden="true" />
                </div>
                <h2 className="font-display text-lg font-semibold text-text">{r.empty.title}</h2>
                <p className="mt-2 max-w-md text-sm text-text-muted">
                  {ratingFilter !== "all"
                    ? r.empty.filtered
                    : view === "received"
                      ? r.empty.received
                      : view === "written"
                        ? r.empty.written
                        : r.empty.body}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((review) => {
                  const reviewer = getUser(review.reviewerId);
                  const reviewed = getUser(review.reviewedUserId);
                  const product = getProduct(review.productId);
                  const order = getOrder(review.orderId);
                  const isReceived = review.reviewedUserId === myId;
                  const canRespond = isReceived && !review.sellerResponse;
                  const responseDraft = responseDrafts[review.id] ?? "";
                  const responseError = responseErrors[review.id];
                  const responded = !!review.sellerResponse || responseSuccess[review.id];

                  return (
                    <article key={review.id} className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-3">
                          <Image
                            src={reviewer?.avatar || "/images/placeholder-avatar.png"}
                            alt={reviewer?.name || r.card.from}
                            width={44}
                            height={44}
                            className="h-11 w-11 shrink-0 rounded-full object-cover ring-1 ring-border"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-medium text-text">{reviewer?.name ?? "—"}</p>
                              <Badge tone={isReceived ? "primary" : "muted"} className="text-[11px]">
                                {isReceived ? r.filters.received : r.filters.written}
                              </Badge>
                            </div>
                            <p className="text-xs text-text-muted">
                              {r.card.to}: {reviewed?.name ?? "—"} · {r.card.order} {order?.orderNumber ?? review.orderId}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <StarRating value={review.rating} readOnly size={16} label={r.card.rating} />
                              <span className="text-xs text-text-muted">{formatDate(review.createdAt, locale)}</span>
                            </div>
                          </div>
                        </div>

                        {product && (
                          <Link
                            href={`/marketplace/${product.id}`}
                            className="flex shrink-0 items-center gap-3 rounded-xl border border-border bg-surface-alt/40 p-2 transition hover:bg-surface-alt sm:w-56"
                          >
                            <Image
                              src={product.images[0]}
                              alt={product.title[locale]}
                              width={48}
                              height={48}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs text-text-muted">{r.card.product}</p>
                              <p className="truncate text-sm font-medium text-text">{product.title[locale]}</p>
                            </div>
                          </Link>
                        )}
                      </div>

                      <p className="mt-4 text-sm leading-6 text-text">{review.comment}</p>

                      {(review.sellerResponse || canRespond || responded) && (
                        <div className="mt-4 rounded-xl border border-border bg-surface-alt/40 p-4">
                          <div className="flex items-center gap-2 text-sm font-medium text-text">
                            <MessageSquareReply size={16} aria-hidden="true" />
                            {review.sellerResponse ? r.card.sellerResponse : r.card.yourResponse}
                          </div>

                          {review.sellerResponse ? (
                            <p className="mt-2 text-sm leading-6 text-text-muted">{review.sellerResponse}</p>
                          ) : canRespond ? (
                            <div className="mt-3 space-y-3">
                              <label className="block">
                                <span className="sr-only">{r.card.addResponse}</span>
                                <textarea
                                  value={responseDraft}
                                  onChange={(e) => {
                                    setResponseDrafts((p) => ({ ...p, [review.id]: e.target.value }));
                                    if (responseErrors[review.id]) setResponseErrors((p) => ({ ...p, [review.id]: "" }));
                                  }}
                                  rows={3}
                                  maxLength={500}
                                  placeholder={r.card.responsePlaceholder}
                                  className="w-full rounded-xl border border-border bg-bg px-3 py-2.5 text-sm text-text transition focus:border-primary/30 focus:outline-none focus:ring-4 focus:ring-ring"
                                />
                              </label>
                              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <p className={`text-xs ${responseError ? "text-danger" : "text-text-muted"}`}>
                                  {responseError || `${responseDraft.length}/500`}
                                </p>
                                <Button type="button" size="sm" onClick={() => handleResponseSubmit(review.id)}>
                                  {r.card.responseSubmit}
                                </Button>
                              </div>
                            </div>
                          ) : responseSuccess[review.id] ? (
                            <p className="mt-2 text-sm text-success">{r.card.responseSuccess}</p>
                          ) : null}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
