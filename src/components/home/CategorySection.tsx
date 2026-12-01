"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { categories } from "@/data/mock";

export function CategorySection() {
  const { t, locale } = useI18n();

  return (
    <section id="categories" className="section-space">
      <div className="container-page">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              {t.home.categories}
            </h2>
            <p className="mt-3 max-w-2xl text-text-muted">{t.home.categoriesSub}</p>
          </div>
          <Link href="/marketplace" className="text-sm font-medium text-primary hover:text-primary-hover">
            {t.home.viewAll}
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/marketplace?category=${cat.id}`}
              className="group card-base card-hover overflow-hidden"
            >
              <div className="relative aspect-[4/5] bg-surface-alt">
                <Image
                  src={cat.image}
                  alt={cat.name[locale]}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 16vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/0 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-display text-base font-semibold">{cat.name[locale]}</p>
                      <p className="text-xs text-white/80">{cat.count} articles</p>
                    </div>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur">
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
