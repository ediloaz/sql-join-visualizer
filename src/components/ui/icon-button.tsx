import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

export interface IconButtonProps extends Omit<
  ComponentProps<"button">,
  "children" | "aria-label"
> {
  /** Accessible name: the icon alone says nothing to a screen reader. */
  label: string;
  /** An icon; it is hidden from assistive technology. */
  children: ReactNode;
  variant?: "ghost" | "secondary";
}

/** Square 44 px button that shows only an icon. */
export function IconButton({
  label,
  children,
  variant = "ghost",
  className,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(
        "inline-grid size-control shrink-0 place-items-center rounded-pill transition-[background-color,color,scale] active:scale-95",
        "disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-5",
        variant === "ghost"
          ? "text-ink-muted hover:bg-sunken hover:text-ink"
          : "bg-surface text-ink ring-1 ring-line-strong ring-inset hover:bg-sunken",
        className,
      )}
      {...props}
    >
      <span aria-hidden className="contents">
        {children}
      </span>
    </button>
  );
}
