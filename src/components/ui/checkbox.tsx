import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { describedBy, FieldError, useFieldIds } from "./field";
import { cx } from "./cx";

export interface CheckboxProps extends Omit<
  ComponentProps<"input">,
  "type" | "children"
> {
  label: ReactNode;
  /** Extra context, read after the label. */
  description?: ReactNode;
  error?: ReactNode;
  /** Classes for the wrapper. */
  className?: string;
}

/** Native checkbox with the system look; the label is part of the target. */
export function Checkbox({
  label,
  description,
  error,
  id,
  className,
  "aria-describedby": extraDescription,
  ...props
}: CheckboxProps) {
  const ids = useFieldIds(id);
  const descriptionId = `${ids.control}-description`;

  return (
    <div className={cx("min-w-0", className)}>
      <div className="flex gap-3">
        <span className="relative mt-3 grid size-5 shrink-0 place-items-center">
          <input
            id={ids.control}
            type="checkbox"
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy(
              description ? descriptionId : undefined,
              error ? ids.error : undefined,
              extraDescription,
            )}
            className={cx(
              "peer size-5 cursor-pointer appearance-none rounded-sm bg-surface ring-1 ring-line-strong transition-colors ring-inset",
              "checked:bg-primary checked:ring-primary-ink aria-invalid:ring-2 aria-invalid:ring-danger-ink",
              "disabled:cursor-not-allowed disabled:opacity-60",
            )}
            {...props}
          />
          <Check
            aria-hidden
            strokeWidth={3}
            className="pointer-events-none absolute size-3.5 text-on-primary opacity-0 peer-checked:opacity-100"
          />
        </span>
        <div className="min-w-0 py-2.5">
          <label
            htmlFor={ids.control}
            className="block cursor-pointer text-base leading-6 font-medium text-ink"
          >
            {label}
          </label>
          {description ? (
            <p id={descriptionId} className="text-sm text-ink-muted">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      {error ? <FieldError id={ids.error}>{error}</FieldError> : null}
    </div>
  );
}
