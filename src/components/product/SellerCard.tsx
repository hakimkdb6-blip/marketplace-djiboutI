"use client";

import Image from "next/image";
import { BadgeCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { useReviews } from "@/components/dashboard/reviews/ReviewsContext";
import type { User } from "@/types";

export function SellerCard({
  seller,
  listingCount,
  onViewProfile,
}: {
  seller: User;
  listingCount: number;
  onViewProfile: () => void;
}) {
  const { t } = useI18n();
  const { getAverageRatingForUser } = useReviews();
  const { average, count } = getAverageRatingForUser(seller.id);
  const ratingValue = count > 0 ? average : seller.rating;
  const ratingLabel = t.detail.sellerRating.replace("{rating}", ratingValue.toFixed(1));

  return (
    <div className="card-base p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-text-soft">
        {t.detail.sellerTitle}
      </p>

      <div className="mt-4 flex items-center gap-4">
        <Image
          src={seller.avatar}
          alt={seller.name}
          width={56}
          height={56}
          className="rounded-full object-cover"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate font-display font-semibold text-text">
              {seller.name}
            </p>
            {seller.verified && (
              <BadgeCheck size={16} className="shrink-0 text-primary" aria-hidden="true" />
            )}
          </div>
          <p className="mt-1 text-sm text-text-muted">{seller.location}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm">
        <span className="inline-flex items-center gap-1.5 font-medium text-text">
          <Star size={15} className="fill-accent text-accent" aria-hidden="true" />
          {ratingLabel}
          {count > 0 && <span className="text-text-muted font-normal">({count})</span>}
        </span>
        <span className="text-text-muted">
          {t.detail.sellerListings.replace("{count}", String(listingCount))}
        </span>
      </div>

      <Button variant="secondary" className="mt-4 w-full" onClick={onViewProfile}>
        {t.detail.viewProfile}
      </Button>
    </div>
  );
}
