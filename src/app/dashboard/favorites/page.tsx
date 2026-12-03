"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { HeartOff, ShoppingBag } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { formatDJF } from "@/lib/format";
import { dashboardFavoriteIds as initialFavoriteIds, products } from "@/data/mock";
import type { Product } from "@/types";

export default function DashboardFavoritesPage() {
  const { t, locale } = useI18n();
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => [...initialFavoriteIds]);
  const [notice, setNotice] = useState<string | null>(null);

  const favoriteProducts = useMemo(
    () =>
      favoriteIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is Product => Boolean(p)),
    [favoriteIds],
  );

  function removeFavorite(id: string) {
    setFavoriteIds((prev) => prev.filter((x) => x !== id));
    setNotice(t.dashboard.favorites.removed);
    window.setTimeout(() => setNotice(null), 2500);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          {t.dashboard.favorites.title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">{t.dashboard.favorites.subtitle}</p>
      </div>

      {notice && (
        <div
          className="rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success"
          role="status"
          aria-live="polite"
        >
          {notice}
        </div>
      )}

      {favoriteProducts.length === 0 ? (
        <section className="card-base p-10 text-center">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <ShoppingBag size={24} aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-text">{t.dashboard.favorites.empty}</h2>
          <p className="mt-2 text-sm text-text-muted">{t.dashboard.favorites.emptyHint}</p>
          <div className="mt-5">
            <Link href="/marketplace">
              <Button type="button">{t.dashboard.favorites.browse}</Button>
            </Link>
          </div>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {favoriteProducts.map((product) => {
            const listingLabel = {
              sale: t.product.sale,
              exchange: t.product.exchange,
              both: t.product.both,
            }[product.listingType];
            const conditionLabel = {
              new: t.product.new,
              like_new: t.product.like_new,
              good: t.product.good,
              fair: t.product.fair,
            }[product.condition];

            return (
              <article key={product.id} className="group card-base card-hover relative overflow-hidden">
                <Link
                  href={`/products/${product.slug}`}
                  className="absolute inset-0 z-10 rounded-2xl"
                  aria-label={`${t.home.seeDetails} : ${product.title[locale]}`}
                >
                  <span className="sr-only">{product.title[locale]}</span>
                </Link>

                <div className="relative aspect-[4/5] overflow-hidden bg-surface-alt">
                  <Image
                    src={product.images[0]}
                    alt={product.title[locale]}
                    fill
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  />
                  <div className="absolute start-3 top-3 z-20 flex flex-wrap gap-2">
                    <Badge tone={product.listingType === "exchange" ? "accent" : "muted"}>{listingLabel}</Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFavorite(product.id)}
                    className="absolute end-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-danger backdrop-blur transition hover:bg-danger hover:text-white"
                    aria-label={t.dashboard.favorites.remove}
                    title={t.dashboard.favorites.remove}
                  >
                    <HeartOff size={17} aria-hidden="true" />
                  </button>
                </div>

                <div className="p-4">
                  <p className="truncate font-display text-[15px] font-semibold text-text">
                    {product.title[locale]}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    {conditionLabel} · {product.size}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-text">{formatDJF(product.priceDJF)}</p>
                    {product.exchangeValueDJF && (
                      <p className="text-[11px] text-text-soft">~{formatDJF(product.exchangeValueDJF)}</p>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <Image
                        src={product.seller.avatar}
                        alt={product.seller.name}
                        width={24}
                        height={24}
                        className="rounded-full object-cover"
                      />
                      <span className="truncate text-xs text-text-muted">{product.seller.name}</span>
                    </div>
                    <Link
                      href={`/products/${product.slug}`}
                      className="relative z-20 text-xs font-medium text-primary hover:text-primary-hover"
                    >
                      {t.home.seeDetails}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
