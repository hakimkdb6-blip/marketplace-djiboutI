import type { ListingType, ProductCondition } from "@/types";

export const PRODUCT_CONDITIONS: readonly ProductCondition[] = [
  "new",
  "like_new",
  "good",
  "fair",
];

export const LISTING_TYPES: readonly ListingType[] = [
  "sale",
  "exchange",
  "both",
];

export const SIZE_OPTIONS = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "36",
  "38",
  "40",
  "42",
  "44",
  "one_size",
  "not_applicable",
] as const;

export type SellSizeOption = (typeof SIZE_OPTIONS)[number];

export function isSellSizeOption(value: string): value is SellSizeOption {
  return (SIZE_OPTIONS as readonly string[]).includes(value);
}

export function resolveSizeLabel(
  value: string,
  labels: { oneSize: string; notApplicable: string },
): string {
  if (!value) return "";
  if (value === "one_size") return labels.oneSize;
  if (value === "not_applicable") return labels.notApplicable;
  return value;
}
