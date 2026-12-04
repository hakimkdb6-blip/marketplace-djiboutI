"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Heart, ShoppingCart } from "lucide-react";
import type { Product } from "@/types";
import { useI18n } from "@/lib/i18n";
import { formatDJF } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { useCart } from "@/components/cart/CartContext";
import type { CartErrorCode } from "@/lib/cart/rules";

export function ProductCard({ product }: { product: Product }) {
  const { locale, t } = useI18n();
  const { addItem } = useCart();
  const [isFavorite, setIsFavorite] = useState(false);
  const [feedback, setFeedback] = useState<
    { ok: true } | { ok: false; error: CartErrorCode } | null
  >(null);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 3500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  function handleAddToCart() {
    const result = addItem(product, 1);
    setFeedback(result);
  }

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
    <article className="group card-base card-hover relative overflow-hidden">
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
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        <div className="absolute start-3 top-3 z-20 flex flex-wrap gap-2">
          <Badge tone={product.listingType === "exchange" ? "accent" : "muted"}>
            {listingLabel}
          </Badge>
        </div>
        <button
          type="button"
          aria-label={
            isFavorite
              ? t.marketplace.removeFavorite
              : t.marketplace.addFavorite
          }
          aria-pressed={isFavorite}
          onClick={() => setIsFavorite((current) => !current)}
          className="absolute end-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-text-muted backdrop-blur transition hover:text-danger"
        >
          <Heart
            size={17}
            fill={isFavorite ? "currentColor" : "none"}
            className={isFavorite ? "text-danger" : undefined}
          />
        </button>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-[15px] font-semibold text-text">
              {product.title[locale]}
            </p>
            <p className="mt-1 text-xs text-text-muted">
              {conditionLabel} · {product.size}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-text">
            {formatDJF(product.priceDJF)}
          </p>
          {product.exchangeValueDJF && (
            <p className="text-[11px] text-text-soft">
              ~{formatDJF(product.exchangeValueDJF)}
            </p>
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
            <span className="truncate text-xs text-text-muted">
              {product.seller.name}
            </span>
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="relative z-20 text-xs font-medium text-primary hover:text-primary-hover"
          >
            {t.home.seeDetails}
          </Link>
        </div>

        <div className="relative z-20 mt-3">
          <button
            type="button"
            onClick={handleAddToCart}
            className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-full border border-border bg-surface-alt px-3 text-xs font-medium text-text transition hover:border-primary/40 hover:bg-primary hover:text-white"
          >
            {feedback?.ok ? (
              <>
                <Check size={14} aria-hidden="true" />
                {t.cart.added}
              </>
            ) : (
              <>
                <ShoppingCart size={14} aria-hidden="true" />
                {t.cart.addToCart}
              </>
            )}
          </button>

          {feedback && (
            <div
              role={feedback.ok ? "status" : "alert"}
              className={`mt-2 flex items-center justify-between gap-2 text-[11px] leading-4 ${
                feedback.ok ? "text-primary font-medium" : "text-danger"
              }`}
            >
              <span>
                {feedback.ok
                  ? t.cart.added
                  : t.cart.errors[feedback.error] ?? t.cart.errors.unavailable}
              </span>
              {feedback.ok && (
                <Link
                  href="/cart"
                  className="shrink-0 font-semibold underline underline-offset-2"
                >
                  {t.cart.viewCart}
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
