import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { SellDraft } from "./draft";

type SellErrorMessages = Dictionary["sell"]["errors"];

export type SellField =
  | "images"
  | "title"
  | "categoryId"
  | "description"
  | "condition"
  | "listingType"
  | "priceDJF"
  | "exchangeValueDJF";

export type SellErrors = Partial<Record<SellField, string>>;

export const SELL_FIELD_ORDER: SellField[] = [
  "images",
  "title",
  "categoryId",
  "description",
  "condition",
  "listingType",
  "priceDJF",
  "exchangeValueDJF",
];

function validateAmount(
  raw: string,
  messages: {
    required: string;
    invalid: string;
    negative: string;
  },
): string | null {
  const value = raw.trim();

  if (!value) return messages.required;
  if (/^-\d+$/.test(value)) return messages.negative;
  if (!/^\d+$/.test(value)) return messages.invalid;
  if (!Number.isSafeInteger(Number(value))) return messages.invalid;

  return null;
}

export function validateSellDraft(
  draft: SellDraft,
  messages: SellErrorMessages,
): SellErrors {
  const errors: SellErrors = {};

  if (draft.images.length === 0) {
    errors.images = messages.imagesRequired;
  }

  if (!draft.title.trim()) {
    errors.title = messages.titleRequired;
  } else if (draft.title.trim().length > 80) {
    errors.title = messages.titleTooLong;
  }

  if (!draft.categoryId) {
    errors.categoryId = messages.categoryRequired;
  }

  if (!draft.description.trim()) {
    errors.description = messages.descriptionRequired;
  } else if (draft.description.trim().length > 1000) {
    errors.description = messages.descriptionTooLong;
  }

  if (!draft.condition) {
    errors.condition = messages.conditionRequired;
  }

  if (!draft.listingType) {
    errors.listingType = messages.listingTypeRequired;
  }

  const needsPrice =
    draft.listingType === "sale" || draft.listingType === "both";
  const needsExchange =
    draft.listingType === "exchange" || draft.listingType === "both";

  if (needsPrice) {
    const priceError = validateAmount(draft.priceDJF, {
      required: messages.priceRequired,
      invalid: messages.priceInvalid,
      negative: messages.priceNegative,
    });
    if (priceError) errors.priceDJF = priceError;
  }

  if (needsExchange) {
    const exchangeError = validateAmount(draft.exchangeValueDJF, {
      required: messages.exchangeValueRequired,
      invalid: messages.exchangeValueInvalid,
      negative: messages.exchangeValueNegative,
    });
    if (exchangeError) errors.exchangeValueDJF = exchangeError;
  }

  return errors;
}

export function firstInvalidField(errors: SellErrors): SellField | null {
  return SELL_FIELD_ORDER.find((field) => Boolean(errors[field])) ?? null;
}
