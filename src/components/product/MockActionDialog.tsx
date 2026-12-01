"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";

export type MockDialogKind = "buy" | "exchange" | "seller";

export function MockActionDialog({
  kind,
  onClose,
}: {
  kind: MockDialogKind;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const content = {
    buy: { title: t.detail.buyDialogTitle, body: t.detail.buyDialogBody },
    exchange: {
      title: t.detail.exchangeDialogTitle,
      body: t.detail.exchangeDialogBody,
    },
    seller: {
      title: t.detail.sellerDialogTitle,
      body: t.detail.sellerDialogBody,
    },
  }[kind];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mock-action-dialog-title"
        aria-describedby="mock-action-dialog-body"
        className="card-base relative z-10 w-full max-w-md p-6 sm:p-8"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.detail.close}
          className="absolute end-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-text-muted transition hover:bg-surface-alt hover:text-text"
        >
          <X size={18} />
        </button>

        <h2
          id="mock-action-dialog-title"
          className="pe-10 font-display text-xl font-semibold text-text"
        >
          {content.title}
        </h2>
        <p
          id="mock-action-dialog-body"
          className="mt-3 text-sm leading-6 text-text-muted"
        >
          {content.body}
        </p>

        <div className="mt-6 flex justify-end">
          <Button variant="primary" onClick={onClose}>
            {t.detail.gotIt}
          </Button>
        </div>
      </div>
    </div>
  );
}
