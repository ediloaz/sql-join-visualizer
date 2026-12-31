import Link from "next/link";
import type { ReactNode } from "react";
import type { ThemeToggleLabels } from "@/components/shared/theme-toggle";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

const monogram = [...siteConfig.shortName][0]?.toUpperCase();

/** Brand on the left; the page's own actions (such as the language) and the theme choice on the right. */
export function Header({
  themeLabels,
  homeHref = "/",
  actions,
}: {
  themeLabels: ThemeToggleLabels;
  /** Home page in the language of the page. */
  homeHref?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="border-b border-line">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href={homeHref}
          className="flex min-h-control min-w-0 items-center gap-2.5 rounded-md font-display text-lg font-bold tracking-tight text-ink"
        >
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-base text-on-primary"
          >
            {monogram}
          </span>
          {/* On phones the controls need the room: the monogram stays and the name is read, not shown. */}
          <span className="truncate max-sm:sr-only">
            {siteConfig.shortName}
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {actions}
          {siteConfig.features.themeToggle ? (
            <ThemeToggle labels={themeLabels} />
          ) : null}
        </div>
      </Container>
    </header>
  );
}
