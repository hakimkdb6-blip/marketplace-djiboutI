import type { ReactNode } from "react";

type Tone = "default" | "primary" | "accent" | "success" | "muted";

const tones: Record<Tone, string> = {
  default: "bg-surface-alt text-text-muted border-border",
  primary: "bg-primary-soft text-primary border-primary/10",
  accent: "bg-accent-soft text-accent-text border-accent/20",
  success: "bg-success-soft text-success border-success-border",
  muted: "bg-surface/90 text-text border-border backdrop-blur",
};

export function Badge({
  children,
  tone = "default",
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
