import { useId } from "react";
import { cx } from "@/components/ui/cx";
import { JOIN_KIND_IDS, type JoinKind } from "@/domain/join/join-kinds";
import type { Dictionary } from "@/i18n/en";

/**
 * INNER / LEFT as a segmented control: native radios in a radiogroup, so Tab enters the group and the arrow keys
 * move and choose. It lists the kinds of the registry, so a new kind shows up once it has its texts.
 */
export function JoinKindPicker({
  t,
  value,
  onChange,
}: {
  t: Dictionary["controls"];
  value: JoinKind;
  onChange: (join: JoinKind) => void;
}) {
  const name = useId();
  return (
    <div
      role="radiogroup"
      aria-label={t.joinKind}
      className="flex w-full gap-1 rounded-pill bg-sunken p-1 ring-1 ring-line ring-inset sm:w-auto"
    >
      {JOIN_KIND_IDS.map((kind) => {
        const { label, hint } = t.joinKinds[kind];
        return (
          <label key={kind} className="relative min-w-0 flex-1 sm:flex-none">
            <input
              type="radio"
              name={name}
              value={kind}
              checked={value === kind}
              onChange={() => onChange(kind)}
              className="peer sr-only"
            />
            <span
              className={cx(
                "flex h-control cursor-pointer items-center justify-center gap-2 rounded-pill px-4 whitespace-nowrap text-ink-muted transition-[background-color,color,box-shadow] select-none",
                "peer-checked:bg-surface peer-checked:text-primary-ink peer-checked:shadow-sm hover:text-ink",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-focus peer-focus-visible:outline-solid",
              )}
            >
              <span className="font-mono text-[0.8125rem] font-semibold">
                {label}
              </span>
              <span className="hidden text-xs text-ink-muted lg:inline">
                {hint}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
