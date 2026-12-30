import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export interface RelatedLink {
  readonly href: string;
  readonly label: string;
  /** One line under the label. */
  readonly description?: string;
}

/**
 * Links to other pages or sibling tools, for the `related` zone of `ToolLayout`. Paths of this site stay client-side
 * links; full URLs go out as plain anchors.
 */
export function RelatedLinks({ links }: { links: readonly RelatedLink[] }) {
  if (links.length === 0) return null;
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {links.map(({ href, label, description }) => {
        const internal = href.startsWith("/");
        const Icon = internal ? ArrowRight : ArrowUpRight;
        const content = (
          <>
            {label}
            <Icon
              aria-hidden
              className="size-4 shrink-0 transition-transform duration-(--motion-fast) group-hover:translate-x-0.5"
            />
          </>
        );
        const className =
          "group inline-flex min-h-control items-center gap-1.5 rounded-sm text-lg font-semibold text-primary-ink underline-offset-4 hover:underline";
        return (
          <li key={href}>
            {internal ? (
              <Link href={href} className={className}>
                {content}
              </Link>
            ) : (
              <a href={href} className={className}>
                {content}
              </a>
            )}
            {description ? (
              <p className="text-ink-muted">{description}</p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
