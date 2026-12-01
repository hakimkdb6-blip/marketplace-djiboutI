"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import {
  getPasswordStrength,
  isValidEmail,
  isValidPhone,
  passwordRequirements,
} from "@/lib/auth/validation";
import { AuthField } from "./AuthField";
import { AuthShell } from "./AuthShell";
import { PasswordInput } from "./PasswordInput";

type RegisterErrors = {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
};

export function RegisterForm() {
  const { t } = useI18n();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");

  const inputClass =
    "mt-2 h-11 w-full rounded-xl border bg-bg px-4 text-sm text-text placeholder:text-text-soft transition focus:border-primary/35 focus:ring-4 focus:ring-ring";

  const strength = getPasswordStrength(password);
  const strengthPercent = (strength.score / 4) * 100;
  const strengthTone =
    strength.level === "weak"
      ? "bg-danger"
      : strength.level === "fair"
        ? "bg-warning"
        : strength.level === "good"
          ? "bg-info"
          : "bg-success";

  function clearError(key: keyof RegisterErrors) {
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function validate(): RegisterErrors {
    const next: RegisterErrors = {};
    if (!fullName.trim()) next.fullName = t.auth.register.errors.fullNameRequired;
    const trimmedEmail = email.trim();
    if (!trimmedEmail) next.email = t.auth.register.errors.emailRequired;
    else if (!isValidEmail(trimmedEmail)) next.email = t.auth.register.errors.emailInvalid;
    const trimmedPhone = phone.trim();
    if (!trimmedPhone) next.phone = t.auth.register.errors.phoneRequired;
    else if (!isValidPhone(trimmedPhone)) next.phone = t.auth.register.errors.phoneInvalid;
    if (!password) next.password = t.auth.register.errors.passwordRequired;
    else if (password.length < 8) next.password = t.auth.register.errors.passwordMinLength;
    if (!confirmPassword) next.confirmPassword = t.auth.register.errors.confirmRequired;
    else if (confirmPassword !== password) next.confirmPassword = t.auth.register.errors.confirmMismatch;
    if (!termsAccepted) next.terms = t.auth.register.errors.termsRequired;
    return next;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setStatus("submitting");
    await new Promise((resolve) => setTimeout(resolve, 800));
    setStatus("success");
  }

  if (status === "success") {
    return (
      <AuthShell
        eyebrow={t.auth.register.eyebrow}
        title={t.auth.register.title}
        subtitle={t.auth.register.subtitle}
      >
        <div className="rounded-2xl border border-success-border bg-success-soft p-5 sm:p-6" role="status" aria-live="polite">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-success">
              <CheckCircle2 size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-text">{t.auth.register.successTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-text-muted">{t.auth.register.successBody}</p>
            </div>
          </div>
          <div className="mt-5">
            <Link
              href="/login"
              className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-white transition hover:bg-primary-hover"
            >
              {t.auth.register.goToLogin}
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  const reqs = [
    { ok: passwordRequirements.minLength(password), label: t.auth.register.requirements.minLength },
    { ok: passwordRequirements.lowercase(password), label: t.auth.register.requirements.lowercase },
    { ok: passwordRequirements.uppercase(password), label: t.auth.register.requirements.uppercase },
    { ok: passwordRequirements.number(password), label: t.auth.register.requirements.number },
    { ok: passwordRequirements.symbol(password), label: t.auth.register.requirements.symbol },
  ];

  return (
    <AuthShell eyebrow={t.auth.register.eyebrow} title={t.auth.register.title} subtitle={t.auth.register.subtitle}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <AuthField id="register-full-name" label={t.auth.register.fullNameLabel} required error={errors.fullName}>
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              name="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => { setFullName(e.target.value); clearError("fullName"); }}
              placeholder={t.auth.register.fullNamePlaceholder}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={`${inputClass} ${invalid ? "border-danger/60" : "border-border"}`}
            />
          )}
        </AuthField>

        <AuthField id="register-email" label={t.auth.register.emailLabel} required error={errors.email}>
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); clearError("email"); }}
              placeholder={t.auth.shared.emailPlaceholder}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={`${inputClass} ${invalid ? "border-danger/60" : "border-border"}`}
            />
          )}
        </AuthField>

        <AuthField
          id="register-phone"
          label={t.auth.register.phoneLabel}
          required
          hint={t.auth.register.phoneHint}
          error={errors.phone}
        >
          {({ id, describedBy, invalid }) => (
            <input
              id={id}
              name="phone"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => { setPhone(e.target.value); clearError("phone"); }}
              placeholder={t.auth.register.phonePlaceholder}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={`${inputClass} ${invalid ? "border-danger/60" : "border-border"}`}
            />
          )}
        </AuthField>

        <AuthField id="register-password" label={t.auth.register.passwordLabel} required error={errors.password}>
          {({ id, describedBy, invalid }) => (
            <PasswordInput
              id={id}
              name="new-password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); clearError("password"); }}
              placeholder={t.auth.shared.passwordPlaceholder}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              invalid={invalid}
              showLabel={t.auth.shared.showPassword}
              hideLabel={t.auth.shared.hidePassword}
            />
          )}
        </AuthField>

        <div className="rounded-xl border border-border bg-surface-alt/50 p-4">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="font-medium text-text-muted">{t.auth.register.strengthLabel}</span>
            <span className="font-medium text-text">{password ? t.auth.register.strength[strength.level] : "—"}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
            <div
              className={`h-full rounded-full transition-all duration-300 ${password ? strengthTone : ""}`}
              style={{ width: password ? `${strengthPercent}%` : "0%" }}
            />
          </div>
          <p className="mt-3 text-xs font-medium text-text-muted">{t.auth.register.requirementsTitle}</p>
          <ul className="mt-2 grid gap-1.5 text-xs text-text-muted sm:grid-cols-2">
            {reqs.map((req) => (
              <li key={req.label} className={`flex items-center gap-2 ${req.ok ? "text-success" : ""}`}>
                <span
                  className={`inline-block h-1.5 w-1.5 rounded-full ${req.ok ? "bg-success" : "bg-border-strong"}`}
                  aria-hidden="true"
                />
                <span>{req.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <AuthField id="register-confirm-password" label={t.auth.register.confirmPasswordLabel} required error={errors.confirmPassword}>
          {({ id, describedBy, invalid }) => (
            <PasswordInput
              id={id}
              name="confirm-password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => { setConfirmPassword(e.target.value); clearError("confirmPassword"); }}
              placeholder={t.auth.register.confirmPasswordPlaceholder}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              invalid={invalid}
              showLabel={t.auth.shared.showPassword}
              hideLabel={t.auth.shared.hidePassword}
            />
          )}
        </AuthField>

        <div className="min-w-0">
          <label className="flex items-start gap-3 text-sm text-text-muted">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => { setTermsAccepted(e.target.checked); clearError("terms"); }}
              aria-invalid={errors.terms ? true : undefined}
              aria-describedby={errors.terms ? "register-terms-error" : undefined}
              className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-ring"
            />
            <span>{t.auth.register.termsLabel}</span>
          </label>
          {errors.terms && (
            <p id="register-terms-error" role="alert" className="mt-2 text-xs font-medium text-danger">
              {errors.terms}
            </p>
          )}
        </div>

        <div className="pt-1">
          <Button type="submit" className="w-full sm:w-auto sm:min-w-[200px]" disabled={status === "submitting"}>
            {status === "submitting" ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                {t.auth.register.submitting}
              </>
            ) : (
              t.auth.register.submit
            )}
          </Button>
        </div>

        <p className="text-sm text-text-muted">
          {t.auth.register.haveAccount}{" "}
          <Link href="/login" className="font-medium text-primary-text transition hover:text-primary-text-hover">
            {t.auth.register.signIn}
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
