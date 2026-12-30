import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export interface ResultCardProps extends Omit<ComponentProps<"div">, "title"> {
  label: ReactNode;
  value: ReactNode;
  /** One line that explains the value. */
  detail?: ReactNode;
  /** Controls about this result, such as copy or share. */
  actions?: ReactNode;
  /** The main result of the page, tinted with the brand. */
  emphasis?: boolean;
}

/**
 * A computed value with its label. To announce changes, put `aria-live="polite"` on the element that wraps the
 * results, not on each card.
 */
export function ResultCard({
  label,
  value,
  detail,
  actions,
  emphasis = false,
  className,
  ...props
}: ResultCardProps) {
  return (
    <div
      className={cx(
        "rounded-xl p-5 ring-1 ring-inset",
        emphasis ? "bg-primary-soft ring-primary/25" : "bg-surface ring-line",
        className,
      )}
      {...props}
    >
      <dl>
        <dt className="text-sm font-medium text-ink-muted">{label}</dt>
        <dd className="mt-1 font-display text-3xl font-semibold tracking-tight wrap-break-word text-ink tabular-nums sm:text-4xl">
          {value}
        </dd>
        {detail ? (
          <dd className="mt-2 text-sm text-ink-muted">{detail}</dd>
        ) : null}
      </dl>
      {actions ? (
        <div className="mt-4 flex flex-wrap gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
