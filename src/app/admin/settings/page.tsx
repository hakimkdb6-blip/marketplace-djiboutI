"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { primaryLocales, localeNames } from "@/lib/i18n/config";
import type { Locale } from "@/types";

export default function AdminSettingsPage() {
  const { t, locale, setLocale } = useI18n();
  const [emailNotif, setEmailNotif] = useState(true);
  const [reportNotif, setReportNotif] = useState(true);
  const [approvalNotif, setApprovalNotif] = useState(true);
  const [compactMode, setCompactMode] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-text">{t.admin.settings.title}</h1>
        <p className="text-sm text-text-muted">{t.admin.settings.subtitle}</p>
        <p className="mt-1 text-xs text-accent">{t.admin.settings.noRealSecurity}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card-base p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-text">{t.admin.settings.profile}</h2>
            <Badge tone="accent">{t.admin.layout.mockBadge}</Badge>
          </div>
          <div className="grid gap-3 text-sm">
            <div className="rounded-xl bg-surface-alt p-3"><p className="text-text-muted">{t.admin.settings.name}</p><p className="text-text font-medium">{t.admin.layout.adminName}</p></div>
            <div className="rounded-xl bg-surface-alt p-3"><p className="text-text-muted">{t.admin.settings.email}</p><p className="text-text font-medium">admin@souqdjibouti.demo</p></div>
            <div className="rounded-xl bg-surface-alt p-3"><p className="text-text-muted">{t.admin.settings.role}</p><p className="text-text font-medium">{t.admin.layout.adminRole}</p></div>
          </div>

          <label className="block text-sm">
            <span className="text-text-muted block mb-1">{t.admin.settings.language}</span>
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="w-full rounded-xl border border-border bg-surface px-3 py-2.5"
            >
              {primaryLocales.map((l) => (
                <option key={l} value={l}>{localeNames[l]}</option>
              ))}
            </select>
          </label>
        </section>

        <section className="card-base p-5 space-y-4">
          <h2 className="font-display text-lg font-semibold text-text">{t.admin.settings.notifications}</h2>
          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between gap-3 rounded-xl bg-surface-alt p-3">
              <span className="text-text">{t.admin.settings.emailNotif}</span>
              <input type="checkbox" checked={emailNotif} onChange={(e) => setEmailNotif(e.target.checked)} className="h-4 w-4" />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-xl bg-surface-alt p-3">
              <span className="text-text">{t.admin.settings.reportNotif}</span>
              <input type="checkbox" checked={reportNotif} onChange={(e) => setReportNotif(e.target.checked)} className="h-4 w-4" />
            </label>
            <label className="flex items-center justify-between gap-3 rounded-xl bg-surface-alt p-3">
              <span className="text-text">{t.admin.settings.approvalNotif}</span>
              <input type="checkbox" checked={approvalNotif} onChange={(e) => setApprovalNotif(e.target.checked)} className="h-4 w-4" />
            </label>
          </div>

          <div className="pt-2 border-t border-border">
            <h3 className="text-sm font-medium text-text mb-3">{t.admin.settings.display}</h3>
            <label className="flex items-center justify-between gap-3 rounded-xl bg-surface-alt p-3 text-sm">
              <span className="text-text">{t.admin.settings.compactMode}</span>
              <input type="checkbox" checked={compactMode} onChange={(e) => setCompactMode(e.target.checked)} className="h-4 w-4" />
            </label>
            <p className="mt-2 text-xs text-text-muted">{t.admin.layout.mockBadge} — {t.admin.settings.noRealSecurity}</p>
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={handleSave}>{t.admin.common.save}</Button>
            {saved && <span className="text-sm text-primary" role="status">{t.admin.settings.saved}</span>}
          </div>
        </section>
      </div>
    </div>
  );
}
