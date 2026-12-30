import type { ComponentProps, ReactNode } from "react";
import { describedBy, useFieldIds } from "./field";
import { cx } from "./cx";

export interface ToggleProps extends Omit<
  ComponentProps<"input">,
  "type" | "role" | "children"
> {
  label: ReactNode;
  /** Extra context, read after the label. */
  description?: ReactNode;
  /** Classes for the row. */
  className?: string;
}

/**
 * On/off setting that applies at once: a native checkbox with `role="switch"`, so Space, forms and refs work as
 * usual. The thumb position tells the state apart without color.
 */
export function Toggle({
  label,
  description,
  id,
  className,
  "aria-describedby": extraDescription,
  ...props
}: ToggleProps) {
  const ids = useFieldIds(id);
  const descriptionId = `${ids.control}-description`;

  return (
    <div
      className={cx(
        "flex min-h-control items-center justify-between gap-4",
        className,
      )}
    >
      <div className="min-w-0 py-2">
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
      <span className="relative inline-flex shrink-0 items-center">
        <input
          id={ids.control}
          type="checkbox"
          role="switch"
          aria-describedby={describedBy(
            description ? descriptionId : undefined,
            extraDescription,
          )}
          className={cx(
            "peer h-7 w-12 cursor-pointer appearance-none rounded-pill bg-line-strong transition-colors checked:bg-primary",
            "disabled:cursor-not-allowed disabled:opacity-60",
          )}
          {...props}
        />
        <span
          aria-hidden
          className="pointer-events-none absolute left-1 size-5 rounded-pill bg-surface shadow-xs transition-[translate,background-color] duration-(--motion-base) peer-checked:translate-x-5 peer-checked:bg-on-primary"
        />
      </span>
    </div>
  );
}
