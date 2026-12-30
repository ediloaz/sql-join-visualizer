import type { ReactNode } from "react";
import { cx } from "./cx";

export interface PageHeadingProps {
  title: ReactNode;
  /** One or two sentences under the title. */
  description?: ReactNode;
  /** Short line above the title, such as a category. */
  eyebrow?: ReactNode;
  /** Actions under the description. */
  children?: ReactNode;
  className?: string;
}

/** The page `<h1>` with its lead. */
export function PageHeading({
  title,
  description,
  eyebrow,
  children,
  className,
}: PageHeadingProps) {
  return (
    <div className={cx("max-w-3xl", className)}>
      {eyebrow ? (
        <p className="mb-3 text-sm font-semibold text-primary-ink">{eyebrow}</p>
      ) : null}
      <h1 className="text-4xl font-bold wrap-break-word text-ink sm:text-5xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 text-lg text-ink-muted sm:text-xl">{description}</p>
      ) : null}
      {children ? (
        <div className="mt-6 flex flex-wrap gap-3">{children}</div>
      ) : null}
    </div>
  );
}
