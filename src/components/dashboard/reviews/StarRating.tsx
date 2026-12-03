"use client";

import { Star } from "lucide-react";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  readOnly?: boolean;
  size?: number;
  label?: string;
  getStarLabel?: (n: number) => string;
}

export function StarRating({
  value,
  onChange,
  readOnly = false,
  size = 20,
  label = "Rating",
  getStarLabel = (n) => `${n} star${n > 1 ? "s" : ""}`,
}: StarRatingProps) {
  const stars = [1, 2, 3, 4, 5] as const;
  const interactive = !readOnly && !!onChange;

  return (
    <div
      className="inline-flex items-center gap-1"
      role={interactive ? "radiogroup" : "img"}
      aria-label={interactive ? label : `${label}: ${value} / 5`}
    >
      {stars.map((n) => {
        const filled = n <= value;
        if (!interactive) {
          return (
            <Star
              key={n}
              size={size}
              className={filled ? "fill-amber-400 text-amber-400" : "text-border"}
              aria-hidden="true"
            />
          );
        }

        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={getStarLabel(n)}
            onClick={() => onChange(n)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") {
                e.preventDefault();
                onChange(Math.min(5, (value || 0) + 1));
              }
              if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
                e.preventDefault();
                onChange(Math.max(1, (value || 1) - 1));
              }
            }}
            className="rounded p-0.5 transition-colors hover:bg-surface-alt focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Star
              size={size}
              className={filled ? "fill-amber-400 text-amber-400" : "text-text-muted/40"}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
}