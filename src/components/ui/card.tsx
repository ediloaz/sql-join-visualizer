import type { ComponentProps } from "react";
import { cx } from "./cx";

/** Raised surface that groups related content. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cx(
        "rounded-xl bg-surface p-5 shadow-sm ring-1 ring-line sm:p-6",
        className,
      )}
      {...props}
    />
  );
}
