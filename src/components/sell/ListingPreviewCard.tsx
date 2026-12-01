"use client";

import Image from "next/image";
import { ImageIcon, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { formatDJF } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { SelectedImage, SellDraft } from "@/lib/sell/draft";
import { resolveSizeLabel } from "@/lib/sell/options";

interface ListingPreviewCardProps {
  draft: SellDraft;
  images: SelectedImage[];
  categoryName: string;
}

function amountOrPending(value: string, pending: string): string {
  const normalized = value.trim();
  if (!/^\d+$/.test(normalized)) return pending;
  const amount = Number(normalized);
  return Number.isSafeInteger(amount) ? formatDJF(amount) : pending;
}

export function ListingPreviewCard({
  draft,
  images,
  categoryName,
}: ListingPreviewCardProps) {
  const { t } = useI18n();
  const mainImage = images[0]?.url;
  const pending = t.sell.preview.pending;

  const listingLabel = draft.listingType
    ? t.product[draft.listingType]
    : t.sell.preview.listingType;
  const conditionLabel = draft.condition
    ? t.product[draft.condition]
    : pending;
  const sizeLabel = resolveSizeLabel(draft.size, {
    oneSize: t.sell.details.sizeOneSize,
    notApplicable: t.sell.details.sizeNotApplicable,
  });

  const showPrice = draft.listingType !== "exchange";
  const showExchange =
    draft.listingType === "exchange" || draft.listingType === "both";

  return (
    <article className="card-base min-w-0 overflow-hidden">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface-alt">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={draft.title.trim() || t.sell.preview.emptyTitle}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 360px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-text-soft">
              <ImageIcon size={22} aria-hidden="true" />
            </div>
            <p className="mt-3 text-xs font-medium text-text-muted">
              {t.sell.preview.emptyImage}
            </p>
          </div>
        )}

        <div className="absolute start-3 top-3 z-10 flex flex-wrap gap-2">
          <Badge tone={draft.listingType === "exchange" ? "accent" : "muted"}>
            {listingLabel}
          </Badge>
        </div>
      </div>

      <div className="p-4">
        <h3 className="break-words font-display text-[15px] font-semibold text-text">
          {draft.title.trim() || t.sell.preview.emptyTitle}
        </h3>
        <p className="mt-1 break-words text-xs text-text-muted">
          {categoryName} · {conditionLabel}
        </p>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
          {showPrice && (
            <p className="text-sm font-semibold text-text">
              {amountOrPending(draft.priceDJF, pending)}
            </p>
          )}
          {showExchange && (
            <p className="text-[11px] text-text-soft">
              ~{amountOrPending(draft.exchangeValueDJF, pending)}
            </p>
          )}
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-3 border-t border-border pt-4 text-xs">
          <div className="min-w-0">
            <dt className="text-text-muted">{t.detail.category}</dt>
            <dd className="mt-1 break-words font-medium text-text">
              {categoryName}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-text-muted">{t.detail.condition}</dt>
            <dd className="mt-1 break-words font-medium text-text">
              {conditionLabel}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-text-muted">{t.detail.size}</dt>
            <dd className="mt-1 break-words font-medium text-text">
              {sizeLabel || pending}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-text-muted">{t.detail.color}</dt>
            <dd className="mt-1 break-words font-medium text-text">
              {draft.color.trim() || pending}
            </dd>
          </div>
        </dl>

        {draft.location.trim() && (
          <p className="mt-4 flex items-start gap-2 text-xs text-text-muted">
            <MapPin size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words">{draft.location.trim()}</span>
          </p>
        )}

        <p className="mt-4 line-clamp-3 whitespace-pre-line text-xs leading-5 text-text-muted">
          {draft.description.trim() || pending}
        </p>

        {showExchange && draft.exchangePreferences.trim() && (
          <p className="mt-3 border-t border-border pt-3 text-[11px] leading-5 text-text-soft">
            {draft.exchangePreferences.trim()}
          </p>
        )}
      </div>
    </article>
  );
}
