"use client";

import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  aside?: ReactNode;
}

export function AuthShell({ eyebrow, title, subtitle, children, aside }: AuthShellProps) {
  const { t } = useI18n();

  return (
    <main className="section-space">
      <div className="container-page">
        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-start">
          <section className="card-base p-6 sm:p-8 lg:p-10">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary-text">
              {eyebrow}
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-text-muted sm:text-base">
              {subtitle}
            </p>
            <div className="mt-8">{children}</div>
          </section>

          <aside className="card-base bg-surface-warm p-6 sm:p-7">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-text">
              <ShieldCheck size={22} aria-hidden="true" />
            </div>
            <p className="mt-4 font-display text-lg font-semibold text-text">{t.brand}</p>
            <p className="mt-2 text-sm leading-6 text-text-muted">{t.auth.shared.prototypeNote}</p>
            {aside ? <div className="mt-6 border-t border-border pt-5">{aside}</div> : null}
          </aside>
        </div>
      </div>
    </main>
  );
}
