"use client";

import Link from "next/link";
import { ArrowRight, Search, ShieldCheck, RefreshCw, MapPin } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { HeroImageMarquee } from "./HeroImageMarquee";

export function Hero() {
  const { t } = useI18n();

  const trust = [
    { icon: MapPin, label: t.hero.trust1 },
    { icon: ShieldCheck, label: t.hero.trust3 },
    { icon: RefreshCw, label: t.hero.trust2 },
  ];

  return (
    <section className="relative overflow-hidden border-b border-border bg-surface-warm">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(200,169,106,0.18),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(31,77,62,0.08),transparent_30%)]" />
      <div className="container-page relative py-14 sm:py-16 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <p className="inline-flex items-center rounded-full border border-primary/15 bg-surface/70 px-4 py-1.5 text-xs font-medium tracking-wide text-primary">
              {t.hero.eyebrow}
            </p>
            <h1 className="mt-6 max-w-xl font-display text-4xl font-semibold leading-[1.1] tracking-tight text-text sm:text-5xl lg:text-6xl">
              {t.hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-text-muted sm:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/marketplace"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-white transition hover:bg-primary-hover"
              >
                {t.hero.ctaPrimary}
                <ArrowRight size={16} className="rtl:rotate-180" />
              </Link>
              <Link
                href="/sell"
                className="inline-flex h-12 items-center justify-center rounded-full border border-border bg-surface px-6 text-sm font-medium text-text transition hover:bg-surface-alt"
              >
                {t.hero.ctaSecondary}
              </Link>
            </div>

            <div className="mt-8 max-w-xl rounded-2xl border border-border bg-surface p-2 shadow-sm">
              <label className="relative block">
                <Search
                  size={18}
                  className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-text-soft"
                />
                <input
                  type="search"
                  placeholder={t.nav.searchPlaceholder}
                  className="h-12 w-full rounded-xl bg-transparent ps-11 pe-4 text-sm text-text placeholder:text-text-soft focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {trust.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-sm text-text-muted">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Icon size={15} />
                  </span>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-border bg-surface-alt shadow-[0_20px_60px_rgba(26,26,26,0.08)]">
              <HeroImageMarquee />
            </div>
            <div className="absolute -bottom-4 start-4 rounded-2xl border border-border bg-surface/95 p-4 shadow-lg backdrop-blur sm:start-6 sm:bottom-6">
              <p className="text-xs text-text-muted">Commission échange</p>
              <p className="mt-1 font-display text-lg font-semibold text-text">5% par propriétaire</p>
              <p className="text-xs text-text-soft">Calculée sur son propre produit</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
