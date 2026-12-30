import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { cx } from "./cx";

export interface SectionProps extends Omit<ComponentProps<"section">, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Heading level inside the page outline. */
  level?: 2 | 3;
  /** Keeps the title for screen readers only. */
  hideTitle?: boolean;
}

/** Page region named by its heading. */
export function Section({
  title,
  description,
  level = 2,
  hideTitle = false,
  className,
  children,
  ...props
}: SectionProps) {
  const titleId = useId();
  const Heading = level === 2 ? "h2" : "h3";

  return (
    <section aria-labelledby={titleId} className={className} {...props}>
      <div className={hideTitle ? "sr-only" : "mb-5"}>
        <Heading
          id={titleId}
          className={cx(
            "font-semibold text-ink",
            level === 2 ? "text-2xl sm:text-[1.75rem]" : "text-lg",
          )}
        >
          {title}
        </Heading>
        {description ? (
          <p className="mt-1.5 text-ink-muted">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}
