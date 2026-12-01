"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Theme = "light" | "dark";

const STORAGE_KEY = "souq-theme";
const COLOR_SCHEME_QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

let currentTheme: Theme = "light";

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark";
}

function getPreferredTheme(): Theme {
  if (typeof window === "undefined") return "light";

  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (isTheme(saved)) return saved;

  return window.matchMedia(COLOR_SCHEME_QUERY).matches ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  currentTheme = theme;

  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  }

  listeners.forEach((listener) => listener());
}

function persistTheme(theme: Theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Le stockage local peut être indisponible (navigation privée, quotas).
  }
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);

  const mediaQuery = window.matchMedia(COLOR_SCHEME_QUERY);
  const handleSystemChange = () => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!isTheme(saved)) applyTheme(getPreferredTheme());
  };

  mediaQuery.addEventListener("change", handleSystemChange);
  applyTheme(getPreferredTheme());

  return () => {
    listeners.delete(onStoreChange);
    mediaQuery.removeEventListener("change", handleSystemChange);
  };
}

function getSnapshot(): Theme {
  return currentTheme;
}

function getServerSnapshot(): Theme {
  return "light";
}

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback((next: Theme) => {
    persistTheme(next);
    applyTheme(next);
  }, []);

  const toggleTheme = useCallback(() => {
    const next: Theme = currentTheme === "dark" ? "light" : "dark";
    persistTheme(next);
    applyTheme(next);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
