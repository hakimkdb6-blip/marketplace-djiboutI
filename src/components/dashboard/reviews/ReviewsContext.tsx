"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { reviews as initialReviews } from "@/data/mock";
import { currentUser } from "@/data/mock";
import type { Review, ReviewStatus } from "@/types";

export interface AddReviewInput {
  orderId: string;
  reviewedUserId: string;
  productId: string;
  rating: number;
  comment: string;
}

interface ReviewsContextValue {
  reviews: Review[];
  addReview: (input: AddReviewInput) => { ok: true; review: Review } | { ok: false; error: "duplicate" | "invalid" };
  addSellerResponse: (reviewId: string, response: string) => { ok: true } | { ok: false; error: "not_found" | "not_allowed" | "already_responded" | "invalid" };
  getReviewsForUser: (userId: string) => Review[];
  getReviewsByUser: (userId: string) => Review[];
  getAverageRatingForUser: (userId: string) => { average: number; count: number };
  getRatingDistributionForUser: (userId: string) => Record<1 | 2 | 3 | 4 | 5, number>;
  hasUserReviewedOrder: (orderId: string, reviewerId?: string) => boolean;
}

const ReviewsContext = createContext<ReviewsContextValue | null>(null);

function cloneInitial(): Review[] {
  return initialReviews.map((r) => ({ ...r }));
}

function makeId() {
  return `rev-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function ReviewsProvider({ children }: { children: ReactNode }) {
  const [reviews, setReviews] = useState<Review[]>(cloneInitial);

  const value = useMemo<ReviewsContextValue>(() => {
    const getReviewsForUser = (userId: string) =>
      reviews.filter((r) => r.reviewedUserId === userId && r.status === "PUBLISHED");

    const getReviewsByUser = (userId: string) => reviews.filter((r) => r.reviewerId === userId);

    const getAverageRatingForUser = (userId: string) => {
      const list = getReviewsForUser(userId);
      if (list.length === 0) return { average: 0, count: 0 };
      const total = list.reduce((sum, r) => sum + r.rating, 0);
      return { average: total / list.length, count: list.length };
    };

    const getRatingDistributionForUser = (userId: string) => {
      const dist: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      for (const r of getReviewsForUser(userId)) {
        const rating = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
        dist[rating] += 1;
      }
      return dist;
    };

    const hasUserReviewedOrder = (orderId: string, reviewerId = currentUser.id) =>
      reviews.some((r) => r.orderId === orderId && r.reviewerId === reviewerId);

    return {
      reviews,
      addReview: (input) => {
        const rating = Math.round(input.rating);
        const comment = input.comment.trim();
        if (!input.orderId || !input.reviewedUserId || !input.productId) return { ok: false, error: "invalid" };
        if (rating < 1 || rating > 5) return { ok: false, error: "invalid" };
        if (!comment) return { ok: false, error: "invalid" };
        if (hasUserReviewedOrder(input.orderId, currentUser.id)) return { ok: false, error: "duplicate" };

        const review: Review = {
          id: makeId(),
          orderId: input.orderId,
          reviewerId: currentUser.id,
          reviewedUserId: input.reviewedUserId,
          productId: input.productId,
          rating,
          comment,
          createdAt: new Date().toISOString(),
          status: "PUBLISHED" as ReviewStatus,
        };
        setReviews((prev) => [review, ...prev]);
        return { ok: true, review };
      },
      addSellerResponse: (reviewId, response) => {
        const trimmed = response.trim();
        if (!trimmed) return { ok: false, error: "invalid" };
        const target = reviews.find((r) => r.id === reviewId);
        if (!target) return { ok: false, error: "not_found" };
        if (target.reviewedUserId !== currentUser.id) return { ok: false, error: "not_allowed" };
        if (target.sellerResponse && target.sellerResponse.trim()) return { ok: false, error: "already_responded" };
        setReviews((prev) =>
          prev.map((r) => (r.id === reviewId ? { ...r, sellerResponse: trimmed } : r))
        );
        return { ok: true };
      },
      getReviewsForUser,
      getReviewsByUser,
      getAverageRatingForUser,
      getRatingDistributionForUser,
      hasUserReviewedOrder,
    };
  }, [reviews]);

  return <ReviewsContext.Provider value={value}>{children}</ReviewsContext.Provider>;
}

export function useReviews() {
  const ctx = useContext(ReviewsContext);
  if (!ctx) throw new Error("useReviews must be used within ReviewsProvider");
  return ctx;
}