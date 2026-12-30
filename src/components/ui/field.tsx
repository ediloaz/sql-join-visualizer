import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useId } from "react";
import { cx } from "./cx";

/** Label, hint and error shared by the text-like controls. */
export interface FieldProps {
  label: ReactNode;
  /** Help shown under the label and read after it. */
  hint?: ReactNode;
  /** Marks the control invalid and is read with it. */
  error?: ReactNode;
}

export function useFieldIds(id?: string) {
  const generated = useId();
  const control = id ?? generated;
  return { control, hint: `${control}-hint`, error: `${control}-error` };
}

/** Value for `aria-describedby`, skipping the parts that are not rendered. */
export function describedBy(
  ...ids: ReadonlyArray<string | false | null | undefined>
) {
  return ids.filter(Boolean).join(" ") || undefined;
}

export const controlClasses = cx(
  "h-control w-full min-w-0 rounded-md bg-surface px-3.5 text-base text-ink ring-1 ring-line-strong ring-inset",
  "transition-[box-shadow] placeholder:text-ink-muted hover:ring-ink-muted",
  "focus-visible:ring-2 focus-visible:ring-primary-ink focus-visible:outline-none",
  "aria-invalid:ring-2 aria-invalid:ring-danger-ink disabled:cursor-not-allowed disabled:opacity-60",
);

export function FieldError({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      className="mt-1.5 flex gap-1.5 text-sm font-medium text-danger-ink"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function Field({
  ids,
  label,
  hint,
  error,
  className,
  children,
}: FieldProps & {
  ids: ReturnType<typeof useFieldIds>;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cx("min-w-0", className)}>
      <label
        htmlFor={ids.control}
        className="block text-sm font-semibold text-ink"
      >
        {label}
      </label>
      {hint ? (
        <p id={ids.hint} className="mt-0.5 text-sm text-ink-muted">
          {hint}
        </p>
      ) : null}
      <div className="mt-2">{children}</div>
      {error ? <FieldError id={ids.error}>{error}</FieldError> : null}
    </div>
  );
}
