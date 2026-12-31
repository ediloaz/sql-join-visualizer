import { ArrowUpRight, CodeXml } from "lucide-react";
import { Container } from "@/components/ui/container";
import { siteConfig, type FooterLink } from "@/config/site";

const link =
  "inline-flex min-h-control items-center gap-1.5 rounded-sm font-medium text-ink-muted transition-colors hover:text-ink sm:min-h-6";

export interface FooterLabels {
  /** Name of the footer navigation. */
  readonly nav: string;
  /** Read before the author's name. */
  readonly madeBy: string;
  readonly sourceCode: string;
}

/** Quiet footer: author, source code, the configured links and the year of the build. */
export function Footer({
  labels,
  links = siteConfig.footerLinks,
}: {
  labels: FooterLabels;
  /** The configured links with their labels in the language of the page. */
  links?: readonly FooterLink[];
}) {
  const { author, repositoryUrl, name } = siteConfig;

  return (
    <footer className="border-t border-line">
      <Container className="flex flex-col gap-3 py-6 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:py-8">
        <p>
          © {new Date().getFullYear()} {name}
        </p>
        <nav aria-label={labels.nav}>
          <ul className="flex flex-wrap gap-x-6">
            <li>
              <a href={author.url} className={link}>
                {labels.madeBy} {author.name}
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            </li>
            <li>
              <a href={repositoryUrl} className={link}>
                <CodeXml aria-hidden className="size-4" />
                {labels.sourceCode}
              </a>
            </li>
            {links.map((footerLink) => (
              <li key={footerLink.href}>
                <a href={footerLink.href} className={link}>
                  {footerLink.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
