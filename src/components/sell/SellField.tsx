import type { ReactNode } from "react";

interface SellFieldProps {
  id: string;
  label: string;
  requiredLabel: string;
  optionalLabel: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: (props: {
    id: string;
    describedBy?: string;
    invalid: boolean;
  }) => ReactNode;
}

export function SellField({
  id,
  label,
  requiredLabel,
  optionalLabel,
  required = false,
  optional = false,
  hint,
  error,
  children,
}: SellFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy =
    [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-text">
        {label}
        {required && (
          <>
            <span className="ms-1 text-danger" aria-hidden="true">
              *
            </span>
            <span className="sr-only"> ({requiredLabel})</span>
          </>
        )}
        {optional && (
          <span className="ms-2 text-xs font-normal text-text-soft">
            ({optionalLabel})
          </span>
        )}
      </label>

      {hint && (
        <p id={hintId} className="mt-1 text-xs leading-5 text-text-muted">
          {hint}
        </p>
      )}

      {children({ id, describedBy, invalid: Boolean(error) })}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-2 text-xs font-medium text-danger"
        >
          {error}
        </p>
      )}
    </div>
  );
}
