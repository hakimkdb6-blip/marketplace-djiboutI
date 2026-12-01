"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";
import { featuredProducts } from "@/data/mock";
import { ProductCard } from "@/components/product/ProductCard";

export function FeaturedProducts() {
  const { t } = useI18n();

  return (
    <section className="section-space bg-surface">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              {t.home.featured}
            </h2>
            <p className="mt-3 max-w-2xl text-text-muted">{t.home.featuredSub}</p>
          </div>
          <Link href="/marketplace" className="text-sm font-medium text-primary hover:text-primary-hover">
            {t.home.viewAll}
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
