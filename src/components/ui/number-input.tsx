"use client";

import type { ComponentProps, KeyboardEvent } from "react";
import { siteConfig } from "@/config/site";
import type { FieldProps } from "./field";
import { controlClasses, describedBy, Field, useFieldIds } from "./field";
import { cx } from "./cx";

const NUMBER = /^-?\d+(?:[.,]\d+)?$/;

const LOCALE_DECIMAL =
  new Intl.NumberFormat(siteConfig.locale)
    .formatToParts(1.5)
    .find((part) => part.type === "decimal")?.value ?? ".";

function decimalsOf(text: string) {
  return text.split(/[.,]/)[1]?.length ?? 0;
}

/**
 * `text` moved by `delta` within the limits, keeping the decimal separator the person typed (else the locale one).
 * `null` when the text is not a plain number: the key then does what it does in any text field.
 */
function stepText(text: string, delta: number, min?: number, max?: number) {
  const trimmed = text.trim();
  if (trimmed !== "" && !NUMBER.test(trimmed)) return null;

  const current = trimmed === "" ? 0 : Number(trimmed.replace(",", "."));
  const decimals = Math.max(decimalsOf(trimmed), decimalsOf(String(delta)));
  const next = Math.min(
    max ?? Infinity,
    Math.max(min ?? -Infinity, current + delta),
  );
  const separator = /[.,]/.exec(trimmed)?.[0] ?? LOCALE_DECIMAL;
  return next.toFixed(decimals).replace(".", separator);
}

export interface NumberInputProps
  extends
    Omit<
      ComponentProps<"input">,
      | "type"
      | "value"
      | "defaultValue"
      | "onChange"
      | "prefix"
      | "min"
      | "max"
      | "step"
      | "children"
    >,
    FieldProps {
  /** The text as typed, so `12,` or `-` survive while the person writes; parse it where it is used. */
  value: string;
  onValueChange: (value: string) => void;
  min?: number;
  max?: number;
  /** Arrow Up/Down add or subtract it; with Shift, ten times as much. */
  step?: number;
  /** Short text before the value, such as a currency sign. */
  prefix?: string;
  /** Short text after the value, such as a unit. */
  suffix?: string;
  /** Classes for the field wrapper. */
  className?: string;
}

/**
 * Decimal input on a text field (`inputMode="decimal"`): numeric keyboard on phones, either decimal separator,
 * no scroll-wheel surprises of `type="number"`, and arrow-key steps.
 */
export function NumberInput({
  label,
  hint,
  error,
  id,
  className,
  value,
  onValueChange,
  min,
  max,
  step = 1,
  prefix,
  suffix,
  onKeyDown,
  style,
  "aria-describedby": extraDescription,
  ...props
}: NumberInputProps) {
  const ids = useFieldIds(id);
  const prefixId = `${ids.control}-prefix`;
  const suffixId = `${ids.control}-suffix`;

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    const delta =
      (event.key === "ArrowUp" ? step : -step) * (event.shiftKey ? 10 : 1);
    const next = stepText(value, delta, min, max);
    if (next === null) return;
    event.preventDefault();
    if (next !== value) onValueChange(next);
  };

  const adornment =
    "pointer-events-none absolute inset-y-0 flex items-center text-base text-ink-muted";

  return (
    <Field
      ids={ids}
      label={label}
      hint={hint}
      error={error}
      className={className}
    >
      <div className="relative">
        {prefix ? (
          <span id={prefixId} className={cx(adornment, "left-3.5")}>
            {prefix}
          </span>
        ) : null}
        <input
          id={ids.control}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={handleKeyDown}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(
            hint ? ids.hint : undefined,
            prefix ? prefixId : undefined,
            suffix ? suffixId : undefined,
            error ? ids.error : undefined,
            extraDescription,
          )}
          className={cx(controlClasses, "tabular-nums")}
          style={{
            // Room for the adornments, measured in characters of the same font.
            paddingLeft: prefix
              ? `calc(1.375rem + ${prefix.length}ch)`
              : undefined,
            paddingRight: suffix
              ? `calc(1.375rem + ${suffix.length}ch)`
              : undefined,
            ...style,
          }}
          {...props}
        />
        {suffix ? (
          <span id={suffixId} className={cx(adornment, "right-3.5")}>
            {suffix}
          </span>
        ) : null}
      </div>
    </Field>
  );
}
