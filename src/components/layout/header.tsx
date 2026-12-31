import Link from "next/link";
import type { ThemeToggleLabels } from "@/components/shared/theme-toggle";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

const monogram = [...siteConfig.shortName][0]?.toUpperCase();

/** Brand on the left, theme choice on the right. */
export function Header({ themeLabels }: { themeLabels: ThemeToggleLabels }) {
  return (
    <header className="border-b border-line">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex min-h-control min-w-0 items-center gap-2.5 rounded-md font-display text-lg font-bold tracking-tight text-ink"
        >
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-base text-on-primary"
          >
            {monogram}
          </span>
          <span className="truncate">{siteConfig.shortName}</span>
        </Link>
        {siteConfig.features.themeToggle ? (
          <ThemeToggle labels={themeLabels} />
        ) : null}
      </Container>
    </header>
  );
}
