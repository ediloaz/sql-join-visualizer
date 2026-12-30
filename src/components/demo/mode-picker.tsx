import { useId } from "react";
import { cx } from "@/components/ui/cx";
import type { PercentageMode } from "@/domain/percentage";
import { PERCENTAGE_MODES } from "@/domain/percentage";
import { formatNumber, formatPercent } from "@/lib/format";

export const MODE_LABELS: Record<
  PercentageMode,
  { label: string; example: string }
> = {
  of: {
    label: "Porcentaje de un número",
    example: `${formatPercent(13)} de ${formatNumber(25000)}`,
  },
  ratio: { label: "Qué porcentaje es", example: "30 de 120" },
  change: { label: "Variación porcentual", example: "De 80 a 100" },
};

/** The three calculations as native radios: Tab enters the group, arrows move, and each option is a large target. */
export function ModePicker({
  value,
  onChange,
}: {
  value: PercentageMode;
  onChange: (mode: PercentageMode) => void;
}) {
  const name = useId();

  return (
    <fieldset>
      <legend className="text-sm font-semibold text-ink">
        ¿Qué querés calcular?
      </legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {PERCENTAGE_MODES.map((mode) => (
          <label key={mode} className="relative block cursor-pointer">
            <input
              type="radio"
              name={name}
              value={mode}
              checked={value === mode}
              onChange={() => onChange(mode)}
              className="peer sr-only"
            />
            <span
              className={cx(
                "flex h-full min-h-control flex-col justify-center rounded-lg px-4 py-3 ring-1 ring-line-strong transition-[background-color,box-shadow] ring-inset",
                "peer-checked:bg-primary-soft peer-checked:ring-2 peer-checked:ring-primary-ink hover:bg-sunken",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus peer-focus-visible:outline-solid",
              )}
            >
              <span className="font-semibold text-ink">
                {MODE_LABELS[mode].label}
              </span>
              <span className="text-sm text-ink-muted tabular-nums">
                {MODE_LABELS[mode].example}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
