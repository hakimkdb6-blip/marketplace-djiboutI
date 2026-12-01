import type { Locale } from "@/types";

export const locales: Locale[] = ["fr", "en", "ar", "so"];
export const primaryLocales: Locale[] = locales;
export const defaultLocale: Locale = "fr";

export const localeNames: Record<Locale, string> = {
  fr: "Français",
  en: "English",
  ar: "العربية",
  so: "Soomaali",
};

export const localeDirections: Record<Locale, "ltr" | "rtl"> = {
  fr: "ltr",
  en: "ltr",
  ar: "rtl",
  so: "ltr",
};
