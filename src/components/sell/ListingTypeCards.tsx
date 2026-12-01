"use client";

import { CheckCircle2, RefreshCw, Tag } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { LISTING_TYPES } from "@/lib/sell/options";
import type { ListingType } from "@/types";

interface ListingTypeCardsProps {
  value: ListingType | "";
  error?: string;
  onChange: (value: ListingType) => void;
}

export function ListingTypeCards({
  value,
  error,
  onChange,
}: ListingTypeCardsProps) {
  const { t } = useI18n();

  const options: Record<
    ListingType,
    { title: string; description: string; icon: LucideIcon }
  > = {
    sale: {
      title: t.sell.offer.saleTitle,
      description: t.sell.offer.saleDesc,
      icon: Tag,
    },
    exchange: {
      title: t.sell.offer.exchangeTitle,
      description: t.sell.offer.exchangeDesc,
      icon: RefreshCw,
    },
    both: {
      title: t.sell.offer.bothTitle,
      description: t.sell.offer.bothDesc,
      icon: CheckCircle2,
    },
  };

  const describedBy =
    ["sell-listing-type-description", error ? "sell-listing-type-error" : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <fieldset aria-describedby={describedBy}>
      <legend className="sr-only">{t.sell.offer.title}</legend>
      <p id="sell-listing-type-description" className="text-xs text-text-muted">
        {t.sell.offer.subtitle}
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {LISTING_TYPES.map((type) => {
          const option = options[type];
          const Icon = option.icon;
          const selected = value === type;

          return (
            <label key={type} className="relative block cursor-pointer">
              <input
                id={`sell-listing-${type}`}
                type="radio"
                name="sell-listing-type"
                value={type}
                checked={selected}
                onChange={() => onChange(type)}
                className="peer sr-only"
              />
              <span
                className={`block h-full rounded-2xl border bg-surface p-4 transition peer-focus-visible:ring-4 peer-focus-visible:ring-ring ${
                  selected
                    ? "border-primary bg-primary-soft shadow-sm"
                    : "border-border hover:border-border-strong hover:bg-surface-alt"
                }`}
              >
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${
                    selected
                      ? "bg-primary text-white"
                      : "bg-surface-alt text-text-muted"
                  }`}
                >
                  <Icon size={19} aria-hidden="true" />
                </span>
                <span className="mt-3 block font-display text-sm font-semibold text-text">
                  {option.title}
                </span>
                <span className="mt-1 block text-xs leading-5 text-text-muted">
                  {option.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {error && (
        <p
          id="sell-listing-type-error"
          role="alert"
          className="mt-3 text-xs font-medium text-danger"
        >
          {error}
        </p>
      )}
    </fieldset>
  );
}
