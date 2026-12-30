import { siteConfig } from "@/config/site";

/**
 * Two keys: the site opts in (`seo.indexing: true`) and the build is a Vercel production deploy. The unconfigured
 * template, previews and local builds stay out of search results even when the flag is on.
 */
export function isIndexableBuild(
  indexing: boolean,
  vercelEnv: string | undefined,
): boolean {
  return indexing === true && vercelEnv === "production";
}

/** Evaluated once, at build time: every page, robots.txt and the sitemap agree. */
export const isIndexable = isIndexableBuild(
  siteConfig.seo.indexing,
  process.env.VERCEL_ENV,
);
