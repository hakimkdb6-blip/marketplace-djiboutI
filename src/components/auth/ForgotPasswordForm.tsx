"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { isValidEmail } from "@/lib/auth/validation";
import { AuthField } from "./AuthField";
import { AuthShell } from "./AuthShell";

type ForgotErrors = { email?: string };

export function ForgotPasswordForm() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<ForgotErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");

  const inputClass =
    "mt-2 h-11 w-full rounded-xl border bg-bg px-4 text-sm text-text placeholder:text-text-soft transition focus:border-primary/35 focus:ring-4 focus:ring-ring";

  function validate(): ForgotErrors {
    const next: ForgotErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) next.email = t.auth.forgotPassword.errors.emailRequired;
    else if (!isValidEmail(trimmedEmail)) next.email = t.auth.forgotPassword.errors.emailInvalid;
    return next;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("submitting");
    await new Promise((resolve) => setTimeout(resolve, 700));
    setStatus("success");
  }

  if (status === "success") {
    return (
      <AuthShell
        eyebrow={t.auth.forgotPassword.eyebrow}
        title={t.auth.forgotPassword.title}
        subtitle={t.auth.forgotPassword.subtitle}
      >
        <div className="rounded-2xl border border-success-border bg-success-soft p-5 sm:p-6" role="status" aria-live="polite">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-success">
              <CheckCircle2 size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-text">{t.auth.forgotPassword.successTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-text-muted">{t.auth.forgotPassword.successBody}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={() => { setStatus("idle"); setEmail(""); }}>
              {t.auth.forgotPassword.sendAnother}
            </Button>
            <Link
              href="/login"
              className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-primary-text transition hover:bg-surface-alt"
            >
              {t.auth.forgotPassword.backToLogin}
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow={t.auth.forgotPassword.eyebrow}
      title={t.auth.forgotPassword.title}
      subtitle={t.auth.forgotPassword.subtitle}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <AuthField id="forgot-email" label={t.auth.forgotPassword.emailLabel} required error={errors.email}>
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors({});
              }}
              placeholder={t.auth.shared.emailPlaceholder}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={`${inputClass} ${invalid ? "border-danger/60" : "border-border"}`}
            />
          )}
        </AuthField>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
          <Button type="submit" className="w-full sm:w-auto sm:min-w-[220px]" disabled={status === "submitting"}>
            {status === "submitting" ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                {t.auth.forgotPassword.submitting}
              </>
            ) : (
              t.auth.forgotPassword.submit
            )}
          </Button>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-text-muted transition hover:text-text"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {t.auth.forgotPassword.backToLogin}
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
