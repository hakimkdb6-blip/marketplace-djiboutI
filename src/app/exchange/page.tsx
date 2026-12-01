"use client";

import Link from "next/link";
import { ArrowLeftRight, ArrowRight, Info } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function ExchangePage() {
  const { t } = useI18n();

  return (
    <main className="section-space">
      <div className="container-page">
        <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-surface p-8 text-center shadow-sm sm:p-12">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <ArrowLeftRight size={26} aria-hidden="true" />
          </div>
          <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-text-soft">
            {t.brand}
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {t.exchange.title}
          </h1>
          <p className="mt-4 text-sm leading-6 text-text-muted sm:text-base">
            {t.exchange.landing.body}
          </p>
          <p className="mt-4 flex items-start justify-center gap-2 text-xs leading-5 text-text-soft">
            <Info size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{t.exchange.prototypeNote}</span>
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/marketplace"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-white transition hover:bg-primary-hover"
            >
              {t.exchange.landing.cta}
              <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
