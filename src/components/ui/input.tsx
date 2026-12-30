import type { ComponentProps } from "react";
import type { FieldProps } from "./field";
import { controlClasses, describedBy, Field, useFieldIds } from "./field";

export interface InputProps
  extends Omit<ComponentProps<"input">, "children">, FieldProps {
  /** Classes for the field wrapper; the input keeps the system look. */
  className?: string;
}

/** Labelled text input; any native attribute reaches the `<input>`. */
export function Input({
  label,
  hint,
  error,
  id,
  className,
  "aria-describedby": extraDescription,
  ...props
}: InputProps) {
  const ids = useFieldIds(id);

  return (
    <Field
      ids={ids}
      label={label}
      hint={hint}
      error={error}
      className={className}
    >
      <input
        id={ids.control}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(
          hint ? ids.hint : undefined,
          error ? ids.error : undefined,
          extraDescription,
        )}
        className={controlClasses}
        {...props}
      />
    </Field>
  );
}
