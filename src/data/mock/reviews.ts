import type { Review } from "@/types";

export const reviews: Review[] = [
  {
    id: "rev-1",
    orderId: "ord-5",
    reviewerId: "u4",
    reviewedUserId: "u1",
    productId: "p5",
    rating: 5,
    comment:
      "Excellent experience. The product matched the description perfectly, communication was smooth, and delivery was on time.",
    createdAt: "2026-03-13T10:30:00.000Z",
    sellerResponse:
      "Thank you so much for your trust! It was a pleasure completing this order with you.",
    status: "PUBLISHED",
  },
  {
    id: "rev-2",
    orderId: "ord-1",
    reviewerId: "u1",
    reviewedUserId: "u2",
    productId: "p2",
    rating: 4,
    comment:
      "Good product and careful packaging. Delivery took a bit longer than expected, but overall I am satisfied with the purchase.",
    createdAt: "2026-03-12T16:45:00.000Z",
    status: "PUBLISHED",
  },
];

export function getReviewsByReviewedUser(userId: string): Review[] {
  return reviews.filter((r) => r.reviewedUserId === userId && r.status === "PUBLISHED");
}

export function getReviewsByReviewer(userId: string): Review[] {
  return reviews.filter((r) => r.reviewerId === userId);
}

export function getAverageRatingForUser(userId: string): { average: number; count: number } {
  const userReviews = getReviewsByReviewedUser(userId);
  if (userReviews.length === 0) return { average: 0, count: 0 };
  const total = userReviews.reduce((sum, r) => sum + r.rating, 0);
  return { average: total / userReviews.length, count: userReviews.length };
}

export function getRatingDistributionForUser(userId: string): Record<1 | 2 | 3 | 4 | 5, number> {
  const dist: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of getReviewsByReviewedUser(userId)) {
    const rating = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    dist[rating] += 1;
  }
  return dist;
}

export function hasReviewForOrderByReviewer(orderId: string, reviewerId: string, allReviews: Review[] = reviews): boolean {
  return allReviews.some((r) => r.orderId === orderId && r.reviewerId === reviewerId);
}