"use client";

import Image from "next/image";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";

function imageLabel(template: string, index: number, total: number): string {
  return template
    .replace("{index}", String(index + 1))
    .replace("{total}", String(total));
}

export function ProductGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const { t } = useI18n();
  const [activeIndex, setActiveIndex] = useState(0);
  const total = images.length;

  return (
    <div>
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-border bg-surface-alt">
        <Image
          src={images[activeIndex]}
          alt={`${title} — ${imageLabel(t.detail.galleryImage, activeIndex, total)}`}
          fill
          priority
          className="object-cover"
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
        <span className="absolute bottom-4 end-4 rounded-full bg-surface/90 px-3 py-1 text-xs font-medium text-text backdrop-blur">
          {imageLabel(t.detail.galleryImage, activeIndex, total)}
        </span>
      </div>

      {total > 1 && (
        <div
          role="group"
          aria-label={t.detail.galleryLabel}
          className="mt-4 flex gap-3 overflow-x-auto pb-2"
        >
          {images.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={imageLabel(t.detail.galleryImage, index, total)}
              aria-pressed={activeIndex === index}
              className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                activeIndex === index
                  ? "border-primary"
                  : "border-border hover:border-border-strong"
              }`}
            >
              <Image src={src} alt="" fill className="object-cover" sizes="64px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
