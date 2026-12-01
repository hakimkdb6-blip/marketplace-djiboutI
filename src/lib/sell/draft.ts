import type { ListingType, ProductCondition } from "@/types";

export interface SelectedImage {
  id: string;
  url: string;
  name: string;
}

export interface SellDraft {
  images: SelectedImage[];
  title: string;
  categoryId: string;
  brand: string;
  description: string;
  condition: ProductCondition | "";
  size: string;
  color: string;
  location: string;
  listingType: ListingType | "";
  priceDJF: string;
  exchangeValueDJF: string;
  exchangePreferences: string;
}

export const MAX_SELL_IMAGES = 5;

export const emptySellDraft: SellDraft = {
  images: [],
  title: "",
  categoryId: "",
  brand: "",
  description: "",
  condition: "",
  size: "",
  color: "",
  location: "",
  listingType: "",
  priceDJF: "",
  exchangeValueDJF: "",
  exchangePreferences: "",
};

export function createImageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function formatTemplate(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}
