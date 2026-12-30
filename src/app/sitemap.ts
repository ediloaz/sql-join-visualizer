import type { MetadataRoute } from "next";
import { isIndexable } from "@/seo/indexing";
import { canonicalUrl } from "@/seo/metadata";
import { indexableRoutes } from "@/seo/routes";

/** The registry of indexable routes, or nothing when the build must stay out of search results. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!isIndexable) return [];
  return indexableRoutes.map(({ path, lastModified }) => ({
    url: canonicalUrl(path),
    ...(lastModified ? { lastModified } : {}),
  }));
}
