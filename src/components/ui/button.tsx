import type { ComponentProps } from "react";
import { cx } from "./cx";

export type ButtonVariant = "primary" | "secondary" | "ghost";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary shadow-xs hover:bg-primary-hover",
  secondary:
    "bg-surface text-ink ring-1 ring-line-strong ring-inset hover:bg-sunken",
  ghost: "text-primary-ink hover:bg-primary-soft",
};

/** Button look, also for links: `<a className={buttonClasses()}>`. */
export function buttonClasses({
  variant = "primary",
  className,
}: { variant?: ButtonVariant; className?: string } = {}) {
  return cx(
    "inline-flex min-h-control items-center justify-center gap-2 rounded-pill px-5 text-base font-semibold whitespace-nowrap select-none",
    "transition-[background-color,color,scale] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:size-4.5 [&_svg]:shrink-0",
    VARIANTS[variant],
    className,
  );
}

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
}

export function Button({
  variant,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, className })}
      {...props}
    />
  );
}
