import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { isIndexable } from "@/seo/indexing";

/**
 * Indexable builds allow everything, query strings included: a crawler has to fetch a URL with parameters to see its
 * canonical, which points to the clean URL. Every other build blocks the whole site.
 */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
