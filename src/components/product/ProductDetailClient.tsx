"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Heart,
  RefreshCw,
  Share2,
  ShoppingBag,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { categories } from "@/data/mock";
import { formatDate, formatDJF } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { Product } from "@/types";
import {
  MockActionDialog,
  type MockDialogKind,
} from "./MockActionDialog";
import { ProductCard } from "./ProductCard";
import { ProductGallery } from "./ProductGallery";
import { SellerCard } from "./SellerCard";

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="mt-1 font-medium text-text">{value}</dd>
    </div>
  );
}

export function ProductDetailClient({
  product,
  similarProducts,
  listingCount,
}: {
  product: Product;
  similarProducts: Product[];
  listingCount: number;
}) {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);
  const [dialog, setDialog] = useState<MockDialogKind | null>(null);
  const [shareMessage, setShareMessage] = useState<"copied" | "failed" | null>(
    null,
  );

  const closeDialog = useCallback(() => setDialog(null), []);

  useEffect(() => {
    if (!shareMessage) return;
    const timer = setTimeout(() => setShareMessage(null), 2500);
    return () => clearTimeout(timer);
  }, [shareMessage]);

  const handleShare = useCallback(async () => {
    const url = window.location.href;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: product.title[locale], url });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setShareMessage("copied");
        return;
      }
      setShareMessage("failed");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setShareMessage("failed");
    }
  }, [locale, product.title]);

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

  const categoryName = categories.find(
    (category) => category.id === product.categoryId,
  )?.name[locale];

  const canBuy = product.listingType !== "exchange";
  const canExchange = product.listingType !== "sale";
  const exchangeValue = product.exchangeValueDJF ?? product.priceDJF;

  return (
    <main className="section-space">
      <div className="container-page">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-text-muted"
        >
          <Link href="/" className="transition hover:text-primary">
            {t.detail.breadcrumbHome}
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <Link href="/marketplace" className="transition hover:text-primary">
            {t.detail.breadcrumbMarketplace}
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="max-w-[220px] truncate font-medium text-text sm:max-w-none">
            {product.title[locale]}
          </span>
        </nav>

        <div className="mt-6">
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 text-sm font-medium text-primary transition hover:text-primary-hover"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {t.detail.backToMarketplace}
          </Link>
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
          <ProductGallery images={product.images} title={product.title[locale]} />

          <div className="flex flex-col gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={product.listingType === "exchange" ? "accent" : "primary"}>
                  {listingLabel}
                </Badge>
                <Badge>{conditionLabel}</Badge>
              </div>

              <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
                {product.title[locale]}
              </h1>
              {product.brand && (
                <p className="mt-2 text-sm text-text-muted">{product.brand}</p>
              )}
              <p className="mt-5 font-display text-2xl font-semibold text-primary">
                {formatDJF(product.priceDJF)}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border py-6 text-sm">
              {categoryName && <Info label={t.detail.category} value={categoryName} />}
              <Info label={t.detail.condition} value={conditionLabel} />
              <Info label={t.detail.size} value={product.size} />
              {product.color && (
                <Info label={t.detail.color} value={product.color[locale]} />
              )}
              <Info label={t.detail.offerType} value={listingLabel} />
              <Info label={t.detail.listedOn} value={formatDate(product.createdAt, locale)} />
            </dl>

            <div>
              <h2 className="font-display text-lg font-semibold text-text">
                {t.detail.description}
              </h2>
              <p className="mt-2 text-sm leading-7 text-text-muted">
                {product.description[locale]}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                className="min-w-[180px] flex-1"
                disabled={!canBuy}
                onClick={() => setDialog("buy")}
              >
                <ShoppingBag size={18} aria-hidden="true" />
                {t.detail.buyNow}
              </Button>
              <Button
                size="lg"
                variant="secondary"
                className="min-w-[180px] flex-1"
                disabled={!canExchange}
                onClick={() => router.push(`/exchange/${product.id}`)}
              >
                <RefreshCw size={18} aria-hidden="true" />
                {t.detail.proposeExchange}
              </Button>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                aria-pressed={isFavorite}
                onClick={() => setIsFavorite((current) => !current)}
              >
                <Heart
                  size={17}
                  fill={isFavorite ? "currentColor" : "none"}
                  className={isFavorite ? "text-danger" : undefined}
                  aria-hidden="true"
                />
                {isFavorite ? t.detail.removeFavorite : t.detail.addFavorite}
              </Button>
              <Button variant="ghost" onClick={handleShare}>
                <Share2 size={17} aria-hidden="true" />
                {t.detail.share}
              </Button>
            </div>

            {shareMessage && (
              <p role="status" className="text-xs font-medium text-primary">
                {shareMessage === "copied"
                  ? t.detail.shareCopied
                  : t.detail.shareFailed}
              </p>
            )}

            <SellerCard
              seller={product.seller}
              listingCount={listingCount}
              onViewProfile={() => setDialog("seller")}
            />

            {canExchange && (
              <div className="card-base p-5">
                <h2 className="font-display text-lg font-semibold text-text">
                  {t.detail.exchangeInfoTitle}
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-surface-alt p-4">
                    <p className="text-xs text-text-muted">
                      {t.detail.exchangeValue}
                    </p>
                    <p className="mt-1 font-semibold text-text">
                      {formatDJF(exchangeValue)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-surface-alt p-4">
                    <p className="text-xs text-text-muted">
                      {t.detail.offerType}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-success">
                      <CheckCircle2 size={16} aria-hidden="true" />
                      {t.detail.exchangeAvailable}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-6 text-text-muted">
                  {t.detail.exchangeProcess}
                </p>
              </div>
            )}
          </div>
        </div>

        <section className="mt-16 border-t border-border pt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-text">
                {t.detail.similarTitle}
              </h2>
              <p className="mt-2 text-sm text-text-muted">{t.detail.similarSub}</p>
            </div>
            <Link
              href="/marketplace"
              className="text-sm font-medium text-primary transition hover:text-primary-hover"
            >
              {t.home.viewAll}
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similarProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>

      {dialog && <MockActionDialog kind={dialog} onClose={closeDialog} />}
    </main>
  );
}
