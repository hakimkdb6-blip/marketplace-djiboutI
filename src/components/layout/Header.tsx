"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Search, ShoppingBag, ShoppingCart, X, Globe, ChevronDown, Moon, Sun, Bell } from "lucide-react";
import { useI18n, primaryLocales, localeNames } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { useNotifications } from "@/components/dashboard/notifications/NotificationsContext";
import { useCart } from "@/components/cart/CartContext";
import type { Locale } from "@/types";

export function Header() {
  const { t, locale, setLocale } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const { unreadCount } = useNotifications();
  const { totalQuantity } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  const navItems = [
    { href: "/", label: t.nav.home },
    { href: "/marketplace", label: t.nav.marketplace },
    { href: "/sell", label: t.nav.sell },
    { href: "/exchange", label: t.nav.exchange },
  ];

  const themeLabel = theme === "dark" ? t.nav.themeLight : t.nav.themeDark;
  const ThemeIcon = theme === "dark" ? Sun : Moon;

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-bg/95 backdrop-blur supports-[backdrop-filter]:bg-bg/85">
      <div className="container-page">
        <div className="flex h-[72px] items-center gap-4">
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-text lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label={t.nav.menu}
          >
            <Menu size={20} />
          </button>

          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <ShoppingBag size={20} strokeWidth={1.8} />
            </div>
            <div className="leading-none">
              <span className="block font-display text-lg font-semibold tracking-tight text-text">
                {t.brand}
              </span>
              <span className="hidden text-[11px] tracking-wide text-text-muted sm:block">
                Marketplace
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-4 py-2 text-sm font-medium text-text-muted transition hover:bg-surface-alt hover:text-text"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden flex-1 lg:block">
            <label className="relative block">
              <Search
                size={18}
                className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-text-soft"
              />
              <input
                type="search"
                placeholder={t.nav.searchPlaceholder}
                className="h-11 w-full rounded-full border border-border bg-surface ps-11 pe-4 text-sm text-text placeholder:text-text-soft transition focus:border-primary/30 focus:ring-4 focus:ring-ring"
              />
            </label>
          </div>

          <div className="ms-auto flex items-center gap-2 sm:gap-3">

            <Link
              href="/dashboard/notifications"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-text-muted transition hover:text-text"
              aria-label={
                unreadCount > 0
                  ? `${t.nav.notifications} (${unreadCount})`
                  : t.nav.notifications
              }
              title={t.nav.notifications}
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute -end-0.5 -top-0.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1 py-0.5 text-[10px] font-semibold leading-none text-white ring-2 ring-bg">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-text-muted transition hover:text-text"
              aria-label={themeLabel}
              title={themeLabel}
            >
              <ThemeIcon size={17} />
            </button>

            <Link
              href="/cart"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-text-muted transition hover:text-text"
              aria-label={
                totalQuantity > 0
                  ? `${t.nav.cart} (${totalQuantity})`
                  : t.nav.cart
              }
              title={t.nav.cart}
            >
              <ShoppingCart size={17} />
              {totalQuantity > 0 && (
                <span className="absolute -end-0.5 -top-0.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1 py-0.5 text-[10px] font-semibold leading-none text-white ring-2 ring-bg">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>

            <div className="relative hidden sm:block">
              <button
                onClick={() => setLangOpen((v) => !v)}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-surface px-3 text-sm text-text-muted transition hover:text-text"
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                aria-label={t.nav.language}
              >
                <Globe size={16} />
                <span className="max-w-20 truncate">{localeNames[locale]}</span>
                <ChevronDown size={14} />
              </button>
              {langOpen && (
                <div className="absolute end-0 top-full mt-2 w-44 rounded-2xl border border-border bg-surface p-1.5 shadow-lg">
                  {primaryLocales.map((l) => (
                    <button
                      key={l}
                      onClick={() => {
                        setLocale(l as Locale);
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition ${
                        locale === l
                          ? "bg-primary-soft text-primary font-medium"
                          : "text-text-muted hover:bg-surface-alt hover:text-text"
                      }`}
                    >
                      <span>{localeNames[l as Locale]}</span>
                      {locale === l && <span className="text-xs">●</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/login"
              className="hidden rounded-full px-4 py-2 text-sm font-medium text-text-muted transition hover:text-text lg:inline-flex"
            >
              {t.nav.login}
            </Link>
            <Link
              href="/register"
              className="inline-flex h-10 items-center rounded-full bg-primary px-4 text-sm font-medium text-white transition hover:bg-primary-hover"
            >
              {t.nav.register}
            </Link>
          </div>
        </div>

        <div className="pb-4 lg:hidden">
          <label className="relative block">
            <Search
              size={18}
              className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-text-soft"
            />
            <input
              type="search"
              placeholder={t.nav.searchPlaceholder}
              className="h-11 w-full rounded-full border border-border bg-surface ps-11 pe-4 text-sm text-text placeholder:text-text-soft"
            />
          </label>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/20 lg:hidden" onClick={() => setMobileOpen(false)}>
          <div
            className="absolute inset-y-0 start-0 w-full max-w-xs bg-surface p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-semibold">{t.brand}</span>
              <button
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border"
                onClick={() => setMobileOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <nav className="mt-8 flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-text-muted hover:bg-surface-alt hover:text-text"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/cart"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-3 text-sm font-medium text-text-muted hover:bg-surface-alt hover:text-text"
              >
                <span>{t.nav.cart}</span>
                {totalQuantity > 0 && (
                  <span className="inline-flex min-w-[1.25rem] items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-white">
                    {totalQuantity > 99 ? "99+" : totalQuantity}
                  </span>
                )}
              </Link>
            </nav>
            <div className="mt-8 border-t border-border pt-6">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-text-soft">
                {t.nav.language}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {primaryLocales.map((l) => (
                  <button
                    key={l}
                    onClick={() => setLocale(l as Locale)}
                    className={`rounded-xl border px-3 py-2 text-sm ${
                      locale === l
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border text-text-muted"
                    }`}
                  >
                    {localeNames[l as Locale]}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-6 border-t border-border pt-6">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-text-soft">
                {t.nav.theme}
              </p>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex w-full items-center gap-2 rounded-xl border border-border px-3 py-3 text-sm text-text-muted transition hover:text-text"
              >
                <ThemeIcon size={16} />
                {themeLabel}
              </button>
            </div>
            <div className="mt-8 flex flex-col gap-2">
              <Link href="/login" className="rounded-full border border-border px-4 py-2.5 text-center text-sm font-medium">
                {t.nav.login}
              </Link>
              <Link href="/register" className="rounded-full bg-primary px-4 py-2.5 text-center text-sm font-medium text-white">
                {t.nav.register}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
