"use client";

import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ImageIcon, Star, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  formatTemplate,
  MAX_SELL_IMAGES,
  type SelectedImage,
} from "@/lib/sell/draft";

interface ImageUploaderProps {
  images: SelectedImage[];
  error?: string;
  onFilesSelected: (files: File[]) => void;
  onRemove: (id: string) => void;
  onSetPrimary: (id: string) => void;
}

export function ImageUploader({
  images,
  error,
  onFilesSelected,
  onRemove,
  onSetPrimary,
}: ImageUploaderProps) {
  const { t } = useI18n();
  const [notice, setNotice] = useState<string | null>(null);

  const describedBy =
    ["sell-images-hint", error ? "sell-images-error" : null]
      .filter(Boolean)
      .join(" ") || undefined;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    const imageFiles = selected.filter((file) => file.type.startsWith("image/"));
    const remaining = Math.max(MAX_SELL_IMAGES - images.length, 0);
    const accepted = imageFiles.slice(0, remaining);

    if (selected.length > imageFiles.length) {
      setNotice(t.sell.errors.imageType);
    } else if (imageFiles.length > remaining) {
      setNotice(t.sell.errors.maxImages);
    } else {
      setNotice(null);
    }

    if (accepted.length > 0) onFilesSelected(accepted);
    event.target.value = "";
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          id="sell-images"
          type="file"
          accept="image/*"
          multiple
          className="peer sr-only"
          aria-describedby={describedBy}
          aria-invalid={Boolean(error)}
          onChange={handleChange}
        />
        <label
          htmlFor="sell-images"
          className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-medium text-text transition hover:border-border-strong hover:bg-surface-alt peer-focus-visible:ring-4 peer-focus-visible:ring-ring"
        >
          <ImageIcon size={17} aria-hidden="true" />
          {t.sell.photos.add}
        </label>
        <span className="text-xs font-medium text-text-muted">
          {formatTemplate(t.sell.photos.counter, {
            count: images.length,
            max: MAX_SELL_IMAGES,
          })}
        </span>
      </div>

      <p id="sell-images-hint" className="mt-2 text-xs text-text-muted">
        {t.sell.photos.help}
      </p>

      {error && (
        <p id="sell-images-error" role="alert" className="mt-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}
      {notice && !error && (
        <p role="status" className="mt-2 text-xs font-medium text-warning">
          {notice}
        </p>
      )}

      {images.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-strong bg-surface-warm px-4 py-10 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-text-soft">
            <ImageIcon size={22} aria-hidden="true" />
          </div>
          <p className="mt-4 text-sm font-semibold text-text">
            {t.sell.photos.emptyTitle}
          </p>
          <p className="mt-1 max-w-xs text-xs leading-5 text-text-muted">
            {t.sell.photos.emptyBody}
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {images.map((image, index) => {
            const isPrimary = index === 0;
            return (
              <div
                key={image.id}
                className="relative aspect-square min-w-0 overflow-hidden rounded-xl border border-border bg-surface-alt"
              >
                <Image
                  src={image.url}
                  alt={formatTemplate(t.sell.photos.imageAria, {
                    index: index + 1,
                  })}
                  fill
                  unoptimized
                  sizes="(max-width: 640px) 45vw, (max-width: 1280px) 30vw, 160px"
                  className="object-cover"
                />

                {isPrimary && (
                  <span className="absolute start-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-1 text-[10px] font-semibold text-white shadow-sm">
                    <Star size={11} fill="currentColor" aria-hidden="true" />
                    {t.sell.photos.primary}
                  </span>
                )}

                <div className="absolute start-0 end-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/70 to-transparent p-2">
                  <button
                    type="button"
                    onClick={() => onSetPrimary(image.id)}
                    disabled={isPrimary}
                    aria-label={formatTemplate(t.sell.photos.setPrimary, {
                      index: index + 1,
                    })}
                    aria-pressed={isPrimary}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-text-muted transition hover:text-primary disabled:cursor-default disabled:opacity-70"
                  >
                    <Star
                      size={16}
                      fill={isPrimary ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(image.id)}
                    aria-label={formatTemplate(t.sell.photos.removeAria, {
                      index: index + 1,
                    })}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-text-muted transition hover:text-danger"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
