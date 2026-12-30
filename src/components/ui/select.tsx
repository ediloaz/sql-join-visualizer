import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import type { FieldProps } from "./field";
import { controlClasses, describedBy, Field, useFieldIds } from "./field";
import { cx } from "./cx";

export interface SelectProps extends ComponentProps<"select">, FieldProps {
  /** Classes for the field wrapper. */
  className?: string;
}

/** Native `<select>` with the system look: the platform picker on phones and full keyboard support. */
export function Select({
  label,
  hint,
  error,
  id,
  className,
  children,
  "aria-describedby": extraDescription,
  ...props
}: SelectProps) {
  const ids = useFieldIds(id);

  return (
    <Field
      ids={ids}
      label={label}
      hint={hint}
      error={error}
      className={className}
    >
      <div className="relative">
        <select
          id={ids.control}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(
            hint ? ids.hint : undefined,
            error ? ids.error : undefined,
            extraDescription,
          )}
          className={cx(
            controlClasses,
            "cursor-pointer appearance-none truncate pr-10",
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3.5 size-4.5 -translate-y-1/2 text-ink-muted"
        />
      </div>
    </Field>
  );
}
