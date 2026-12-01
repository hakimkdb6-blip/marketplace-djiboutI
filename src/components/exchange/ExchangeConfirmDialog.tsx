"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ExchangeConfirmDialogProps {
  onCancel: () => void;
  onConfirm: () => void;
}

export function ExchangeConfirmDialog({
  onCancel,
  onConfirm,
}: ExchangeConfirmDialogProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCancel();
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
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        aria-hidden="true"
        onClick={onCancel}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exchange-confirm-title"
        aria-describedby="exchange-confirm-body"
        className="card-base relative z-10 w-full max-w-md p-6 sm:p-8"
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label={t.exchange.success.close}
          className="absolute end-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-text-muted transition hover:bg-surface-alt hover:text-text"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-text">
          <AlertTriangle size={24} aria-hidden="true" />
        </div>

        <h2
          id="exchange-confirm-title"
          className="mt-5 pe-10 font-display text-xl font-semibold text-text"
        >
          {t.exchange.confirm.title}
        </h2>
        <p
          id="exchange-confirm-body"
          className="mt-3 text-sm leading-6 text-text-muted"
        >
          {t.exchange.confirm.body}
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
          <Button ref={cancelRef} variant="secondary" onClick={onCancel}>
            {t.exchange.confirm.cancel}
          </Button>
          <Button variant="primary" onClick={onConfirm}>
            {t.exchange.confirm.confirm}
          </Button>
        </div>
      </div>
    </div>
  );
}
