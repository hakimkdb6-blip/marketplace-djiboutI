"use client";

import { Construction } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  const { t } = useI18n();
  return (
    <main className="section-space">
      <div className="container-page">
        <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-surface p-10 text-center shadow-sm sm:p-14">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Construction size={26} />
          </div>
          <p className="mt-6 text-xs font-medium uppercase tracking-[0.2em] text-text-soft">
            {t.brand}
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-sm leading-6 text-text-muted">
            {description ?? "Cette page sera implémentée dans une prochaine étape du prototype."}
          </p>
        </div>
      </div>
    </main>
  );
}
