import type { ComponentProps } from "react";
import { cx } from "./cx";

export interface ContainerProps extends ComponentProps<"div"> {
  /** `narrow` keeps long text at a comfortable line length. */
  size?: "page" | "narrow";
}

/** Page width and side gutters, shared by header, content and footer. */
export function Container({
  size = "page",
  className,
  ...props
}: ContainerProps) {
  return (
    <div
      className={cx(
        "mx-auto w-full px-4 sm:px-6 lg:px-8",
        size === "page" ? "max-w-page" : "max-w-narrow",
        className,
      )}
      {...props}
    />
  );
}
