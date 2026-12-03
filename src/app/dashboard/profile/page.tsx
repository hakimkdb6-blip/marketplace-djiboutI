"use client";

import { useState, type FormEvent } from "react";
import { Save, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StarRating } from "@/components/dashboard/reviews/StarRating";
import { useI18n } from "@/lib/i18n";
import { currentUser, dashboardProfile } from "@/data/mock";
import { useReviews } from "@/components/dashboard/reviews/ReviewsContext";
import type { DashboardUserProfile } from "@/types";

type ProfileErrors = Partial<Record<keyof DashboardUserProfile, string>>;

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function DashboardProfilePage() {
  const { t } = useI18n();
  const { getAverageRatingForUser } = useReviews();
  const { average: myRating, count: myReviewCount } = getAverageRatingForUser(currentUser.id);
  const [form, setForm] = useState<DashboardUserProfile>({ ...dashboardProfile });
  const [draft, setDraft] = useState<DashboardUserProfile>({ ...dashboardProfile });
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [notice, setNotice] = useState<string | null>(null);

  function startEdit() {
    setDraft({ ...form });
    setErrors({});
    setEditing(true);
  }

  function cancelEdit() {
    setDraft({ ...form });
    setErrors({});
    setEditing(false);
  }

  function validate(values: DashboardUserProfile): ProfileErrors {
    const next: ProfileErrors = {};
    if (!values.fullName.trim()) next.fullName = t.dashboard.profile.errors.fullName;
    if (!values.email.trim() || !isValidEmail(values.email.trim())) next.email = t.dashboard.profile.errors.email;
    if (!values.phone.trim()) next.phone = t.dashboard.profile.errors.phone;
    if (!values.location.trim()) next.location = t.dashboard.profile.errors.location;
    return next;
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors = validate(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setForm({ ...draft, fullName: draft.fullName.trim(), email: draft.email.trim(), phone: draft.phone.trim(), location: draft.location.trim(), avatar: draft.avatar.trim(), bio: draft.bio.trim() });
    setEditing(false);
    setNotice(t.dashboard.profile.saved);
    window.setTimeout(() => setNotice(null), 3000);
  }

  const fieldClass = (hasError: boolean) =>
    `mt-2 h-11 w-full rounded-xl border bg-bg px-3 text-sm text-text transition focus:border-primary/30 focus:ring-4 focus:ring-ring ${
      hasError ? "border-danger/40" : "border-border"
    }`;

  const readOnlyClass = "mt-2 h-11 w-full rounded-xl border border-border bg-surface-alt px-3 text-sm text-text";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-text sm:text-3xl">
            {t.dashboard.profile.title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-text-muted">{t.dashboard.profile.subtitle}</p>
        </div>
        {!editing && (
          <Button type="button" onClick={startEdit}>
            {t.dashboard.profile.edit}
          </Button>
        )}
      </div>

      {notice && (
        <div
          className="rounded-xl border border-success-border bg-success-soft px-4 py-3 text-sm text-success"
          role="status"
          aria-live="polite"
        >
          {notice}
        </div>
      )}

      <section className="card-base p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <img
            src={(editing ? draft.avatar : form.avatar) || form.avatar}
            alt={form.fullName}
            className="h-20 w-20 rounded-2xl object-cover ring-1 ring-border bg-surface-alt"
          />
          <div className="min-w-0">
            <p className="font-display text-xl font-semibold text-text">{form.fullName}</p>
            <p className="text-sm text-text-muted">{form.location}</p>
            {form.bio && <p className="mt-1 text-sm text-text-muted">{form.bio}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <StarRating value={Math.round(myRating)} readOnly size={16} label={t.dashboard.reviews.summary.average} />
              {myReviewCount > 0 ? (
                <span className="text-text-muted">
                  <span className="font-medium text-text">{myRating.toFixed(1)}</span>{" "}
                  ({myReviewCount} {t.dashboard.reviews.summary.total.toLowerCase()})
                </span>
              ) : (
                <span className="text-text-muted">{t.dashboard.reviews.summary.noReviewsYet}</span>
              )}
            </div>
          </div>
        </div>

        <form className="mt-6 space-y-4" onSubmit={onSubmit} noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-text">{t.dashboard.profile.fields.fullName}</span>
              <input
                value={editing ? draft.fullName : form.fullName}
                onChange={(e) => setDraft((d) => ({ ...d, fullName: e.target.value }))}
                readOnly={!editing}
                className={editing ? fieldClass(Boolean(errors.fullName)) : readOnlyClass}
                placeholder={t.dashboard.profile.placeholders.fullName}
                autoComplete="name"
              />
              {errors.fullName && <p className="mt-1 text-xs text-danger">{errors.fullName}</p>}
            </label>

            <label className="block">
              <span className="text-sm font-medium text-text">{t.dashboard.profile.fields.email}</span>
              <input
                type="email"
                value={editing ? draft.email : form.email}
                onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
                readOnly={!editing}
                className={editing ? fieldClass(Boolean(errors.email)) : readOnlyClass}
                placeholder={t.dashboard.profile.placeholders.email}
                autoComplete="email"
                inputMode="email"
              />
              {errors.email && <p className="mt-1 text-xs text-danger">{errors.email}</p>}
            </label>

            <label className="block">
              <span className="text-sm font-medium text-text">{t.dashboard.profile.fields.phone}</span>
              <input
                value={editing ? draft.phone : form.phone}
                onChange={(e) => setDraft((d) => ({ ...d, phone: e.target.value }))}
                readOnly={!editing}
                className={editing ? fieldClass(Boolean(errors.phone)) : readOnlyClass}
                placeholder={t.dashboard.profile.placeholders.phone}
                autoComplete="tel"
                inputMode="tel"
              />
              {errors.phone && <p className="mt-1 text-xs text-danger">{errors.phone}</p>}
            </label>

            <label className="block">
              <span className="text-sm font-medium text-text">{t.dashboard.profile.fields.location}</span>
              <input
                value={editing ? draft.location : form.location}
                onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))}
                readOnly={!editing}
                className={editing ? fieldClass(Boolean(errors.location)) : readOnlyClass}
                placeholder={t.dashboard.profile.placeholders.location}
                autoComplete="address-level2"
              />
              {errors.location && <p className="mt-1 text-xs text-danger">{errors.location}</p>}
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-text">{t.dashboard.profile.fields.avatar}</span>
            <input
              value={editing ? draft.avatar : form.avatar}
              onChange={(e) => setDraft((d) => ({ ...d, avatar: e.target.value }))}
              readOnly={!editing}
              className={editing ? fieldClass(false) : readOnlyClass}
              placeholder={t.dashboard.profile.placeholders.avatar}
              inputMode="url"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-text">{t.dashboard.profile.fields.bio}</span>
            <textarea
              value={editing ? draft.bio : form.bio}
              onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
              readOnly={!editing}
              rows={4}
              className={`mt-2 w-full rounded-xl border bg-bg px-3 py-2.5 text-sm text-text transition focus:border-primary/30 focus:ring-4 focus:ring-ring ${
                editing ? "border-border" : "border-border bg-surface-alt"
              }`}
              placeholder={t.dashboard.profile.placeholders.bio}
            />
          </label>

          {editing && (
            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="secondary" onClick={cancelEdit}>
                <X size={16} aria-hidden="true" /> {t.dashboard.profile.cancel}
              </Button>
              <Button type="submit">
                <Save size={16} aria-hidden="true" /> {t.dashboard.profile.save}
              </Button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
}
