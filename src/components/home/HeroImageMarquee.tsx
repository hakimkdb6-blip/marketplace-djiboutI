"use client";

import Image from "next/image";

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200&h=1500&fit=crop",
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=1500&fit=crop",
  "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=1200&h=1500&fit=crop",
  "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=1200&h=1500&fit=crop",
  "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=1200&h=1500&fit=crop",
] as const;

function ImageGroup({ priority = false }: { priority?: boolean }) {
  return (
    <div className="flex w-full flex-col" aria-hidden="true">
      {HERO_IMAGES.map((src, index) => (
        <div key={src} className="relative aspect-[4/5] w-full shrink-0">
          <Image
            src={src}
            alt=""
            fill
            priority={priority && index === 0}
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      ))}
    </div>
  );
}

export function HeroImageMarquee() {
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)",
      }}
    >
      <div className="hero-image-marquee-track absolute inset-x-0 top-0 flex w-full flex-col">
        <ImageGroup priority />
        <ImageGroup />
      </div>
    </div>
  );
}
