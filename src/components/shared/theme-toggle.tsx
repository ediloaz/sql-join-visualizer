"use client";

import type { LucideIcon } from "lucide-react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useId, useSyncExternalStore } from "react";
import { cx } from "@/components/ui/cx";
import type { ThemePreference } from "./theme";
import {
  readThemePreference,
  setThemePreference,
  subscribeToThemePreference,
} from "./theme";

const OPTIONS: readonly {
  value: ThemePreference;
  icon: LucideIcon;
}[] = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
];

/** The name of the group and of each choice, in the language of the page. */
export type ThemeToggleLabels = Readonly<
  Record<ThemePreference | "legend", string>
>;

/** The server cannot know the saved choice: nothing is selected until hydration reads it. */
const getServerSnapshot = () => null;

/** Light, dark or system theme, as a group of native radios (Tab enters, arrows move). */
export function ThemeToggle({
  labels,
  className,
}: {
  labels: ThemeToggleLabels;
  className?: string;
}) {
  const name = useId();
  const preference = useSyncExternalStore(
    subscribeToThemePreference,
    readThemePreference,
    getServerSnapshot,
  );

  return (
    <fieldset className={cx("shrink-0", className)}>
      <legend className="sr-only">{labels.legend}</legend>
      <div className="flex gap-0.5 rounded-pill bg-sunken p-0.5 ring-1 ring-line ring-inset">
        {OPTIONS.map(({ value, icon: Icon }) => (
          <label key={value} title={labels[value]} className="relative">
            <input
              type="radio"
              name={name}
              value={value}
              checked={preference === value}
              onChange={() => setThemePreference(value)}
              className="peer sr-only"
            />
            <span
              className={cx(
                "grid size-control cursor-pointer place-items-center rounded-pill text-ink-muted transition-colors sm:size-9",
                "peer-checked:bg-surface peer-checked:text-primary-ink peer-checked:shadow-xs hover:text-ink",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-focus peer-focus-visible:outline-solid",
              )}
            >
              <Icon aria-hidden className="size-4.5" />
              <span className="sr-only">{labels[value]}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
