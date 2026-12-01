"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowLeft, CheckCircle2, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ExchangeSuccessDialogProps {
  requestedProductSlug: string;
  onClose: () => void;
}

export function ExchangeSuccessDialog({
  requestedProductSlug,
  onClose,
}: ExchangeSuccessDialogProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR) ?? [],
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exchange-success-title"
        aria-describedby="exchange-success-body"
        className="card-base relative z-10 w-full max-w-md p-6 sm:p-8"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.exchange.success.close}
          className="absolute end-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-text-muted transition hover:bg-surface-alt hover:text-text"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-success-soft text-success">
          <CheckCircle2 size={24} aria-hidden="true" />
        </div>

        <h2
          id="exchange-success-title"
          className="mt-5 pe-10 font-display text-xl font-semibold text-text"
        >
          {t.exchange.success.title}
        </h2>
        <p
          id="exchange-success-body"
          className="mt-3 text-sm leading-6 text-text-muted"
        >
          {t.exchange.success.body}
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Link
            href={`/products/${requestedProductSlug}`}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-medium text-text transition hover:bg-surface-alt"
          >
            <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
            {t.exchange.success.backToProduct}
          </Link>
          <Link
            href="/marketplace"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-white transition hover:bg-primary-hover"
          >
            {t.exchange.success.backToMarketplace}
          </Link>
        </div>
      </div>
    </div>
  );
}
