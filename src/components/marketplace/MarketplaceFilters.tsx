"use client";

import type { ReactNode } from "react";
import { categories } from "@/data/mock";
import { useI18n } from "@/lib/i18n";
import type { ListingType, ProductCondition } from "@/types";

export interface MarketplaceFiltersState {
  categoryId: string;
  minPrice: string;
  maxPrice: string;
  size: string;
  condition: ProductCondition | "all";
  listingType: ListingType | "all";
}

export const initialFilters: MarketplaceFiltersState = {
  categoryId: "all",
  minPrice: "",
  maxPrice: "",
  size: "all",
  condition: "all",
  listingType: "all",
};

interface MarketplaceFiltersProps {
  filters: MarketplaceFiltersState;
  sizes: string[];
  idPrefix: string;
  onChange: <K extends keyof MarketplaceFiltersState>(
    key: K,
    value: MarketplaceFiltersState[K],
  ) => void;
  onReset: () => void;
}

const controlClass =
  "mt-2 h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-text transition focus:border-primary/30 focus:ring-4 focus:ring-ring";

export function MarketplaceFilters({
  filters,
  sizes,
  idPrefix,
  onChange,
  onReset,
}: MarketplaceFiltersProps) {
  const { t, locale } = useI18n();
  const fieldId = (name: string) => `${idPrefix}-${name}`;

  const conditions: ProductCondition[] = ["new", "like_new", "good", "fair"];
  const listingTypes: ListingType[] = ["sale", "exchange", "both"];
  const listingLabels: Record<ListingType, string> = {
    sale: t.product.sale,
    exchange: t.product.exchange,
    both: t.product.both,
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-base font-semibold text-text">
          {t.marketplace.filters}
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-primary transition hover:text-primary-hover"
        >
          {t.marketplace.reset}
        </button>
      </div>

      <FilterField label={t.marketplace.categoriesLabel} htmlFor={fieldId("category")}>
        <select
          id={fieldId("category")}
          className={controlClass}
          value={filters.categoryId}
          onChange={(event) => onChange("categoryId", event.target.value)}
        >
          <option value="all">{t.marketplace.allCategories}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name[locale]}
            </option>
          ))}
        </select>
      </FilterField>

      <div>
        <span className="text-xs font-medium text-text-muted">
          {t.marketplace.price}
        </span>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="sr-only" htmlFor={fieldId("min-price")}>
            {t.marketplace.minPrice}
          </label>
          <input
            id={fieldId("min-price")}
            type="number"
            min={0}
            inputMode="numeric"
            placeholder={t.marketplace.minPrice}
            value={filters.minPrice}
            onChange={(event) => onChange("minPrice", event.target.value)}
            className={controlClass}
          />
          <label className="sr-only" htmlFor={fieldId("max-price")}>
            {t.marketplace.maxPrice}
          </label>
          <input
            id={fieldId("max-price")}
            type="number"
            min={0}
            inputMode="numeric"
            placeholder={t.marketplace.maxPrice}
            value={filters.maxPrice}
            onChange={(event) => onChange("maxPrice", event.target.value)}
            className={controlClass}
          />
        </div>
      </div>

      <FilterField label={t.marketplace.size} htmlFor={fieldId("size")}>
        <select
          id={fieldId("size")}
          className={controlClass}
          value={filters.size}
          onChange={(event) => onChange("size", event.target.value)}
        >
          <option value="all">{t.marketplace.allSizes}</option>
          {sizes.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </FilterField>

      <FilterField label={t.marketplace.condition} htmlFor={fieldId("condition")}>
        <select
          id={fieldId("condition")}
          className={controlClass}
          value={filters.condition}
          onChange={(event) =>
            onChange("condition", event.target.value as ProductCondition | "all")
          }
        >
          <option value="all">{t.marketplace.allConditions}</option>
          {conditions.map((condition) => (
            <option key={condition} value={condition}>
              {t.product[condition]}
            </option>
          ))}
        </select>
      </FilterField>

      <FilterField label={t.marketplace.offerType} htmlFor={fieldId("offer")}>
        <select
          id={fieldId("offer")}
          className={controlClass}
          value={filters.listingType}
          onChange={(event) =>
            onChange("listingType", event.target.value as ListingType | "all")
          }
        >
          <option value="all">{t.marketplace.allOffers}</option>
          {listingTypes.map((listingType) => (
            <option key={listingType} value={listingType}>
              {listingLabels[listingType]}
            </option>
          ))}
        </select>
      </FilterField>
    </div>
  );
}

function FilterField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-xs font-medium text-text-muted">
        {label}
      </label>
      {children}
    </div>
  );
}
