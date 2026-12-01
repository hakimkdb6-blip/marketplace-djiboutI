"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Locale } from "@/types";
import { defaultLocale, localeDirections, primaryLocales } from "./config";
import { dictionaries, type Dictionary } from "./dictionaries";

interface LocaleContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  t: Dictionary;
  setLocale: (locale: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);
const listeners = new Set<() => void>();

let currentLocale: Locale = defaultLocale;

function isSupportedLocale(value: string | null): value is Locale {
  return value !== null && primaryLocales.includes(value as Locale);
}

function getSavedLocale(): Locale {
  try {
    const saved = window.localStorage.getItem("souq-locale");
    if (isSupportedLocale(saved)) return saved;
  } catch {
    // Le stockage local peut être indisponible (navigation privée, quotas).
  }
  return defaultLocale;
}

function applyLocale(locale: Locale) {
  currentLocale = locale;

  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
    document.documentElement.dir = localeDirections[locale];
  }

  try {
    window.localStorage.setItem("souq-locale", locale);
  } catch {
    // Le stockage local peut être indisponible (navigation privée, quotas).
  }

  listeners.forEach((listener) => listener());
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  applyLocale(getSavedLocale());
  return () => {
    listeners.delete(onStoreChange);
  };
}

function getSnapshot(): Locale {
  return currentLocale;
}

function getServerSnapshot(): Locale {
  return defaultLocale;
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setLocale = useCallback((next: Locale) => {
    applyLocale(next);
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      dir: localeDirections[locale],
      t: dictionaries[locale],
      setLocale,
    }),
    [locale, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useI18n must be used within LocaleProvider");
  return ctx;
}
