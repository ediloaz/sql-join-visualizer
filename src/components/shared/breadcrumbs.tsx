import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { breadcrumbNode, type Crumb } from "@/seo/structured-data";
import { JsonLd } from "./json-ld";

/**
 * Where the page sits, from the home page to the page itself (the last crumb), with its `BreadcrumbList`: what search
 * engines read is what the page shows.
 */
export function Breadcrumbs({ crumbs }: { crumbs: readonly Crumb[] }) {
  if (crumbs.length === 0) return null;
  return (
    <nav aria-label="Ruta de navegación" className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5 text-ink-muted">
        {crumbs.map((crumb, index) => (
          <li key={crumb.path} className="flex items-center gap-1.5">
            {index > 0 ? (
              <ChevronRight aria-hidden className="size-3.5 shrink-0" />
            ) : null}
            {index === crumbs.length - 1 ? (
              <span aria-current="page" className="font-medium text-ink">
                {crumb.name}
              </span>
            ) : (
              <Link
                href={crumb.path}
                className="inline-flex min-h-control items-center rounded-sm font-medium text-primary-ink underline-offset-4 hover:underline sm:min-h-6"
              >
                {crumb.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd nodes={[breadcrumbNode(crumbs)]} />
    </nav>
  );
}
