"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/product/ProductCard";
import { categories, products } from "@/data/mock";
import { useI18n } from "@/lib/i18n";
import {
  MarketplaceFilters,
  initialFilters,
  type MarketplaceFiltersState,
} from "./MarketplaceFilters";
import { ProductCardSkeleton } from "./ProductCardSkeleton";
type SortOption = "recent" | "price_asc" | "price_desc";

const PAGE_SIZE = 6;
const SEARCH_DEBOUNCE_MS = 250;

function parsePrice(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function MarketplaceClient() {
  const { locale, t } = useI18n();

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [filters, setFilters] = useState<MarketplaceFiltersState>(initialFilters);
  const [sort, setSort] = useState<SortOption>("recent");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  const sizes = useMemo(
    () =>
      Array.from(new Set(products.map((product) => product.size))).sort((a, b) =>
        a.localeCompare(b, locale),
      ),
    [locale],
  );

  const matchingProducts = useMemo(() => {
    const needle = debouncedQuery.trim().toLocaleLowerCase();
    const minPrice = parsePrice(filters.minPrice);
    const maxPrice = parsePrice(filters.maxPrice);

    return products.filter((product) => {
      if (needle) {
        const category = categories.find((item) => item.id === product.categoryId);
        const searchableParts: string[] = [
          ...Object.values(product.title),
          ...Object.values(product.description),
          ...(category ? Object.values(category.name) : []),
        ];
        if (product.brand) searchableParts.push(product.brand);

        if (!searchableParts.join(" ").toLocaleLowerCase().includes(needle)) {
          return false;
        }
      }

      if (
        filters.categoryId !== "all" &&
        product.categoryId !== filters.categoryId
      ) {
        return false;
      }
      if (minPrice !== null && product.priceDJF < minPrice) return false;
      if (maxPrice !== null && product.priceDJF > maxPrice) return false;
      if (filters.size !== "all" && product.size !== filters.size) return false;
      if (
        filters.condition !== "all" &&
        product.condition !== filters.condition
      ) {
        return false;
      }
      if (
        filters.listingType === "sale" &&
        product.listingType === "exchange"
      ) {
        return false;
      }
      if (
        filters.listingType === "exchange" &&
        product.listingType === "sale"
      ) {
        return false;
      }
      if (
        filters.listingType === "both" &&
        product.listingType !== "both"
      ) {
        return false;
      }

      return true;
    });
  }, [debouncedQuery, filters]);

  const sortedProducts = useMemo(() => {
    const sorted = [...matchingProducts];
    if (sort === "price_asc") {
      sorted.sort((a, b) => a.priceDJF - b.priceDJF);
    } else if (sort === "price_desc") {
      sorted.sort((a, b) => b.priceDJF - a.priceDJF);
    } else {
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    }
    return sorted;
  }, [matchingProducts, sort]);

  const activeFilterCount = [
    filters.categoryId !== "all",
    filters.minPrice !== "",
    filters.maxPrice !== "",
    filters.size !== "all",
    filters.condition !== "all",
    filters.listingType !== "all",
  ].filter(Boolean).length;

  const visibleProducts = sortedProducts.slice(0, visibleCount);
  const hasMore = visibleCount < sortedProducts.length;
  const isSearching = query !== debouncedQuery;

  function handleQueryChange(value: string) {
    setQuery(value);
    setVisibleCount(PAGE_SIZE);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (value === "") {
      setDebouncedQuery("");
      return;
    }
    debounceTimer.current = setTimeout(() => {
      setDebouncedQuery(value);
    }, SEARCH_DEBOUNCE_MS);
  }

  function updateFilter<K extends keyof MarketplaceFiltersState>(
    key: K,
    value: MarketplaceFiltersState[K],
  ) {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setVisibleCount(PAGE_SIZE);
  }

  function resetAll() {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    setQuery("");
    setDebouncedQuery("");
    setFilters(initialFilters);
    setVisibleCount(PAGE_SIZE);
  }

  function handleSortChange(value: SortOption) {
    setSort(value);
    setVisibleCount(PAGE_SIZE);
  }

  const categoryItems = [
    { id: "all", label: t.marketplace.allCategories },
    ...categories.map((category) => ({
      id: category.id,
      label: category.name[locale],
    })),
  ];

  const filterProps = {
    filters,
    sizes,
    onChange: updateFilter,
    onReset: resetAll,
  };

  return (
    <div className="container-page section-space">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          {t.nav.marketplace}
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
          {t.marketplace.title}
        </h1>
        <p className="mt-3 text-text-muted">{t.marketplace.subtitle}</p>
      </div>

      <div className="relative mt-8">
        <Search
          size={20}
          className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-text-soft"
        />
        <input
          id="marketplace-search"
          type="search"
          value={query}
          onChange={(event) => handleQueryChange(event.target.value)}
          placeholder={t.marketplace.searchPlaceholder}
          aria-label={t.marketplace.searchLabel}
          className={`h-14 w-full rounded-2xl border border-border bg-surface text-sm text-text shadow-sm transition placeholder:text-text-soft focus:border-primary/30 focus:ring-4 focus:ring-ring ${
            query ? "ps-12 pe-12" : "ps-12 pe-4"
          }`}
        />
        {query && (
          <button
            type="button"
            onClick={() => handleQueryChange("")}
            aria-label={t.marketplace.clearSearch}
            className="absolute end-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-text-soft transition hover:bg-surface-alt hover:text-text"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div
        className="mt-6 flex gap-2 overflow-x-auto pb-2"
        role="group"
        aria-label={t.marketplace.categoriesLabel}
      >
        {categoryItems.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filters.categoryId === item.id}
            onClick={() => updateFilter("categoryId", item.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
              filters.categoryId === item.id
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-text-muted hover:border-border-strong hover:text-text"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-8 flex items-start gap-8">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="card-base sticky top-24 p-5">
            <MarketplaceFilters {...filterProps} idPrefix="desktop" />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-text-muted" aria-live="polite">
              {t.marketplace.resultsCount.replace(
                "{count}",
                String(sortedProducts.length),
              )}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="lg:hidden"
                onClick={() => setDrawerOpen(true)}
                aria-haspopup="dialog"
                aria-expanded={drawerOpen}
              >
                <SlidersHorizontal size={16} />
                {t.marketplace.openFilters}
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
              <label className="sr-only" htmlFor="marketplace-sort">
                {t.marketplace.sortLabel}
              </label>
              <select
                id="marketplace-sort"
                value={sort}
                onChange={(event) =>
                  handleSortChange(event.target.value as SortOption)
                }
                className="h-9 rounded-full border border-border bg-surface px-3 text-sm text-text transition focus:border-primary/30 focus:ring-4 focus:ring-ring"
              >
                <option value="recent">{t.marketplace.sortRecent}</option>
                <option value="price_asc">{t.marketplace.sortPriceAsc}</option>
                <option value="price_desc">{t.marketplace.sortPriceDesc}</option>
              </select>
            </div>
          </div>

          {isSearching ? (
            <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: PAGE_SIZE }, (_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          ) : sortedProducts.length > 0 ? (
            <>
              <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {hasMore && (
                <div className="mt-10 flex justify-center">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                  >
                    {t.marketplace.loadMore}
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="card-base mt-6 flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-soft text-primary">
                <SearchX size={24} />
              </div>
              <h2 className="mt-5 font-display text-xl font-semibold text-text">
                {t.marketplace.emptyTitle}
              </h2>
              <p className="mt-2 max-w-sm text-sm text-text-muted">
                {t.marketplace.emptyDescription}
              </p>
              <Button
                type="button"
                variant="secondary"
                className="mt-6"
                onClick={resetAll}
              >
                {t.marketplace.clearFilters}
              </Button>
            </div>
          )}
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/30"
            aria-label={t.marketplace.closeFilters}
            onClick={() => setDrawerOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filters-title"
            className="absolute inset-y-0 end-0 flex w-full max-w-sm flex-col bg-surface shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2
                id="mobile-filters-title"
                className="font-display text-base font-semibold text-text"
              >
                {t.marketplace.filters}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t.marketplace.closeFilters}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted transition hover:text-text"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <MarketplaceFilters {...filterProps} idPrefix="mobile" />
            </div>
            <div className="border-t border-border p-5">
              <Button
                type="button"
                className="w-full"
                onClick={() => setDrawerOpen(false)}
              >
                {t.marketplace.showResults.replace(
                  "{count}",
                  String(sortedProducts.length),
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
