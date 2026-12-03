"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Globe, Bell, Moon, Shield, LogOut, Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { useTheme } from "@/lib/theme";
import { primaryLocales } from "@/lib/i18n/config";
import type { Locale } from "@/types";
import { DashboardConfirmDialog } from "@/components/dashboard/DashboardConfirmDialog";

type PasswordErrors = { current?: string; new?: string; confirm?: string };

export default function DashboardSettingsPage() {
  const { t, locale, setLocale } = useI18n();
  const { theme, setTheme } = useTheme();
  const router = useRouter();

  const [emailNotif, setEmailNotif] = useState(true);
  const [exchangeNotif, setExchangeNotif] = useState(true);
  const [productNotif, setProductNotif] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<PasswordErrors>({});
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null);

  const [logoutOpen, setLogoutOpen] = useState(false);

  const localeNames: Record<Locale, string> = {
    fr: "Français",
    en: "English",
    ar: "العربية",
    so: "Soomaali",
  };

  function validatePassword(): PasswordErrors {
    const errs: PasswordErrors = {};
    if (!currentPassword.trim()) errs.current = t.dashboard.settings.passwordErrors.current;
    if (newPassword.trim().length < 8) errs.new = t.dashboard.settings.passwordErrors.new;
    if (confirmPassword !== newPassword) errs.confirm = t.dashboard.settings.passwordErrors.confirm;
    return errs;
  }

  function onPasswordSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validatePassword();
    setPasswordErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordErrors({});
    setPasswordNotice(t.dashboard.settings.passwordChanged);
    window.setTimeout(() => setPasswordNotice(null), 3000);
  }

  function handleLogout() {
    setLogoutOpen(false);
    router.push("/");
  }

  const toggleRow = (label: string, checked: boolean, onChange: (v: boolean) => void) => (
    <label className="flex items-center justify-between gap-4 rounded-xl border border-border px-4 py-3">
      <span className="text-sm text-text">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked ? "bg-primary" : "bg-border-strong"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition ${
            checked ? "translate-x-5 rtl:-translate-x-5" : "translate-x-0.5 rtl:-translate-x-0.5"
          }`}
        />
      </button>
    </label>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
          {t.dashboard.settings.title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-text-muted">{t.dashboard.settings.subtitle}</p>
      </div>

      <section className="card-base p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Globe size={18} className="text-primary" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-text">{t.dashboard.settings.preferences}</h2>
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <p className="text-sm font-medium text-text">{t.dashboard.settings.language}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {primaryLocales.map((l) => {
                const active = l === locale;
                return (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLocale(l)}
                    className={`rounded-xl border px-4 py-3 text-sm font-medium transition ${
                      active
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-border bg-bg text-text-muted hover:bg-surface-alt hover:text-text"
                    }`}
                    aria-pressed={active}
                  >
                    {localeNames[l]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <Bell size={16} className="text-text-muted" aria-hidden="true" />
              <p className="text-sm font-medium text-text">{t.dashboard.settings.notifications}</p>
            </div>
            <p className="mt-1 text-xs text-text-muted">{t.dashboard.settings.notificationsHint}</p>
            <div className="mt-3 space-y-2">
              {toggleRow(t.dashboard.settings.emailNotif, emailNotif, setEmailNotif)}
              {toggleRow(t.dashboard.settings.exchangeNotif, exchangeNotif, setExchangeNotif)}
              {toggleRow(t.dashboard.settings.productNotif, productNotif, setProductNotif)}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <Moon size={16} className="text-text-muted" aria-hidden="true" />
              <p className="text-sm font-medium text-text">{t.dashboard.settings.display}</p>
            </div>
            <div className="mt-3">
              {toggleRow(t.dashboard.settings.darkMode, theme === "dark", (v) => setTheme(v ? "dark" : "light"))}
            </div>
          </div>
        </div>
      </section>

      <section className="card-base p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Shield size={18} className="text-primary" aria-hidden="true" />
          <h2 className="font-display text-lg font-semibold text-text">{t.dashboard.settings.security}</h2>
        </div>
        <p className="mt-1 text-sm text-text-muted">{t.dashboard.settings.securityHint}</p>

        {passwordNotice && (
          <div className="mt-4 rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success" role="status" aria-live="polite">
            {passwordNotice}
          </div>
        )}

        <form className="mt-5 space-y-4 max-w-xl" onSubmit={onPasswordSubmit} noValidate>
          <label className="block">
            <span className="text-sm font-medium text-text">{t.dashboard.settings.currentPassword}</span>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={`mt-2 h-11 w-full rounded-xl border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring ${passwordErrors.current ? "border-danger/40" : "border-border"}`}
              autoComplete="current-password"
            />
            {passwordErrors.current && <p className="mt-1 text-xs text-danger">{passwordErrors.current}</p>}
          </label>
          <label className="block">
            <span className="text-sm font-medium text-text">{t.dashboard.settings.newPassword}</span>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={`mt-2 h-11 w-full rounded-xl border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring ${passwordErrors.new ? "border-danger/40" : "border-border"}`}
              autoComplete="new-password"
            />
            {passwordErrors.new && <p className="mt-1 text-xs text-danger">{passwordErrors.new}</p>}
          </label>
          <label className="block">
            <span className="text-sm font-medium text-text">{t.dashboard.settings.confirmPassword}</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={`mt-2 h-11 w-full rounded-xl border bg-bg px-3 text-sm text-text focus:border-primary/30 focus:ring-4 focus:ring-ring ${passwordErrors.confirm ? "border-danger/40" : "border-border"}`}
              autoComplete="new-password"
            />
            {passwordErrors.confirm && <p className="mt-1 text-xs text-danger">{passwordErrors.confirm}</p>}
          </label>
          <div className="pt-2">
            <Button type="submit">
              <Save size={16} aria-hidden="true" /> {t.dashboard.settings.changePassword}
            </Button>
          </div>
        </form>
      </section>

      <section className="card-base p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-text">{t.dashboard.settings.account}</h2>
        <p className="mt-1 text-sm text-text-muted">{t.dashboard.settings.logoutBody}</p>
        <div className="mt-4">
          <Button
            type="button"
            variant="secondary"
            className="border-danger/20 text-danger hover:bg-danger/5"
            onClick={() => setLogoutOpen(true)}
          >
            <LogOut size={16} aria-hidden="true" /> {t.dashboard.settings.logout}
          </Button>
        </div>
      </section>

      {logoutOpen && (
        <DashboardConfirmDialog
          title={t.dashboard.settings.logoutTitle}
          body={t.dashboard.settings.logoutBody}
          confirmLabel={t.dashboard.settings.logoutConfirm}
          cancelLabel={t.dashboard.settings.logoutCancel}
          onConfirm={handleLogout}
          onCancel={() => setLogoutOpen(false)}
        />
      )}
    </div>
  );
}
