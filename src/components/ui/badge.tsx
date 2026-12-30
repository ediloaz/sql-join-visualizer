import type { ComponentProps } from "react";
import { cx } from "./cx";

export type BadgeTone = "neutral" | "primary";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-sunken text-ink-muted ring-1 ring-line ring-inset",
  primary: "bg-primary-soft text-primary-ink",
};

export interface BadgeProps extends ComponentProps<"span"> {
  tone?: BadgeTone;
}

/** Short static label (a status, a category). Never a button. */
export function Badge({ tone = "neutral", className, ...props }: BadgeProps) {
  return (
    <span
      className={cx(
        "inline-flex h-6 items-center gap-1 rounded-pill px-2.5 text-xs font-semibold whitespace-nowrap [&_svg]:size-3.5",
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
