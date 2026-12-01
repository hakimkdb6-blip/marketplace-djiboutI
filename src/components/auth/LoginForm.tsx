"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n";
import { isValidEmail } from "@/lib/auth/validation";
import { AuthField } from "./AuthField";
import { AuthShell } from "./AuthShell";
import { PasswordInput } from "./PasswordInput";

type LoginErrors = {
  email?: string;
  password?: string;
};

export function LoginForm() {
  const { t } = useI18n();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success">("idle");

  useEffect(() => {
    if (status !== "success") return;
    const timer = window.setTimeout(() => router.push("/marketplace"), 1400);
    return () => window.clearTimeout(timer);
  }, [status, router]);

  const inputClass =
    "mt-2 h-11 w-full rounded-xl border bg-bg px-4 text-sm text-text placeholder:text-text-soft transition focus:border-primary/35 focus:ring-4 focus:ring-ring";

  function validate(): LoginErrors {
    const next: LoginErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) next.email = t.auth.login.errors.emailRequired;
    else if (!isValidEmail(trimmedEmail)) next.email = t.auth.login.errors.emailInvalid;
    if (!password) next.password = t.auth.login.errors.passwordRequired;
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
        eyebrow={t.auth.login.eyebrow}
        title={t.auth.login.title}
        subtitle={t.auth.login.subtitle}
      >
        <div className="rounded-2xl border border-success-border bg-success-soft p-5 sm:p-6" role="status" aria-live="polite">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-success">
              <CheckCircle2 size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-text">{t.auth.login.successTitle}</h2>
              <p className="mt-2 text-sm leading-6 text-text-muted">{t.auth.login.successBody}</p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button type="button" onClick={() => router.push("/marketplace")}>
              {t.auth.login.continue}
            </Button>
            <Link
              href="/marketplace"
              className="inline-flex h-11 items-center rounded-full px-4 text-sm font-medium text-primary-text transition hover:bg-surface-alt"
            >
              {t.nav.marketplace}
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow={t.auth.login.eyebrow} title={t.auth.login.title} subtitle={t.auth.login.subtitle}>
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <AuthField id="login-email" label={t.auth.login.emailLabel} required error={errors.email}>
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
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder={t.auth.shared.emailPlaceholder}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              className={`${inputClass} ${invalid ? "border-danger/60" : "border-border"}`}
            />
          )}
        </AuthField>

        <AuthField id="login-password" label={t.auth.login.passwordLabel} required error={errors.password}>
          {({ id, describedBy, invalid }) => (
            <PasswordInput
              id={id}
              name="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder={t.auth.shared.passwordPlaceholder}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              invalid={invalid}
              showLabel={t.auth.shared.showPassword}
              hideLabel={t.auth.shared.hidePassword}
            />
          )}
        </AuthField>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex items-center gap-2 text-sm text-text-muted">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-border text-primary focus:ring-ring"
            />
            <span>{t.auth.login.rememberMe}</span>
          </label>
          <Link href="/forgot-password" className="text-sm font-medium text-primary-text transition hover:text-primary-text-hover">
            {t.auth.login.forgotPassword}
          </Link>
        </div>

        <div className="pt-1">
          <Button type="submit" className="w-full sm:w-auto sm:min-w-[180px]" disabled={status === "submitting"}>
            {status === "submitting" ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                {t.auth.login.submitting}
              </>
            ) : (
              t.auth.login.submit
            )}
          </Button>
        </div>

        <p className="text-sm text-text-muted">
          {t.auth.login.noAccount}{" "}
          <Link href="/register" className="font-medium text-primary-text transition hover:text-primary-text-hover">
            {t.auth.login.createAccount}
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
