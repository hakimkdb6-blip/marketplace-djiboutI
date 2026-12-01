"use client";

import Link from "next/link";
import { ArrowLeft, PackageX } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function ProductNotFound() {
  const { t } = useI18n();

  return (
    <main className="section-space">
      <div className="container-page">
        <div className="mx-auto max-w-xl rounded-3xl border border-border bg-surface p-10 text-center shadow-sm sm:p-14">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-alt text-text-muted">
            <PackageX size={26} aria-hidden="true" />
          </div>
          <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight text-text">
            {t.detail.notFoundTitle}
          </h1>
          <p className="mt-4 text-sm leading-6 text-text-muted">
            {t.detail.notFoundBody}
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/marketplace"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-white transition hover:bg-primary-hover"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              {t.detail.backToMarketplace}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
