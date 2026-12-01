"use client";

import { ShoppingBag, Tag, RefreshCw } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function HowItWorks() {
  const { t } = useI18n();

  const steps = [
    {
      icon: ShoppingBag,
      title: t.home.buyTitle,
      desc: t.home.buyDesc,
      accent: "bg-primary-soft text-primary",
    },
    {
      icon: Tag,
      title: t.home.sellTitle,
      desc: t.home.sellDesc,
      accent: "bg-accent-soft text-accent-text",
    },
    {
      icon: RefreshCw,
      title: t.home.exchangeTitle,
      desc: t.home.exchangeDesc,
      accent: "bg-success-soft text-success border border-success-border",
    },
  ];

  return (
    <section className="section-space bg-surface border-y border-border">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-text sm:text-4xl">
            {t.home.howTitle}
          </h2>
          <p className="mt-3 text-text-muted">{t.home.howSub}</p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="card-base p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${step.accent}`}>
                    <Icon size={22} strokeWidth={1.8} />
                  </span>
                  <span className="font-display text-sm font-medium text-text-soft">0{i + 1}</span>
                </div>
                <h3 className="mt-6 font-display text-xl font-semibold text-text">{step.title}</h3>
                <p className="mt-3 text-sm leading-6 text-text-muted">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
