import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "./cx";

/** Stack of `AccordionItem`s with separators. */
export function Accordion({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cx("divide-y divide-line border-y border-line", className)}
      {...props}
    />
  );
}

export interface AccordionItemProps extends Omit<
  ComponentProps<"details">,
  "title"
> {
  title: ReactNode;
}

/**
 * Native `<details>`: keyboard, screen readers and find-in-page work without JavaScript, and the content is in the
 * HTML for search engines. Items that share a `name` open one at a time.
 */
export function AccordionItem({
  title,
  children,
  className,
  ...props
}: AccordionItemProps) {
  return (
    <details className={cx("group", className)} {...props}>
      <summary className="flex min-h-control cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-3 text-base font-semibold text-ink transition-colors hover:text-primary-ink [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 text-ink-muted transition-transform duration-(--motion-base) group-open:rotate-180"
        />
      </summary>
      <div className="pb-5 text-ink-muted">{children}</div>
    </details>
  );
}
