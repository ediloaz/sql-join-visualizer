import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { isIndexable } from "./indexing";

const TITLE_SEPARATOR = " · ";

/** The card that `src/app/opengraph-image.tsx` renders, used when neither the page nor the config sets one. */
export const GENERATED_SOCIAL_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${siteConfig.name}: ${siteConfig.description}`,
} as const;

/** What a page says about itself in search results and social previews. */
export interface PageSeo {
  /** Without the site name: it is appended unless the title already contains it. */
  readonly title: string;
  readonly description: string;
  /** Path of the page; any query string or hash is dropped from the canonical URL. */
  readonly path: string;
  /** Absolute path or URL of a social image for this page only. */
  readonly image?: string;
}

/** `Title · Site`, or the title alone when it already names the site. */
export function pageTitle(title: string): string {
  const { locale, name } = siteConfig;
  const named = title
    .toLocaleLowerCase(locale)
    .includes(name.toLocaleLowerCase(locale));
  return named ? title : `${title}${TITLE_SEPARATOR}${name}`;
}

/** Absolute URL of a page without parameters, so every variant of a URL consolidates on one address. */
export function canonicalUrl(path: string): string {
  const url = new URL(path, siteConfig.url);
  if (url.origin !== new URL(siteConfig.url).origin) {
    throw new Error(`Expected a path of this site, got "${path}".`);
  }
  url.search = "";
  url.hash = "";
  return url.href;
}

/** Open Graph wants `language_TERRITORY`: `es-CR` → `es_CR`. */
export function openGraphLocale(locale: string): string {
  const { language, region } = new Intl.Locale(locale);
  return region ? `${language}_${region}` : language;
}

// A page that sets `openGraph` without `images` loses the inherited image, so every page lists one explicitly.
function socialImages(image: string | undefined) {
  const custom = image ?? siteConfig.seo.ogImage;
  return custom ? [{ url: custom }] : [GENERATED_SOCIAL_IMAGE];
}

const crawling: Pick<Metadata, "robots" | "verification"> = {
  robots: { index: isIndexable, follow: isIndexable },
  ...(siteConfig.seo.googleSiteVerification
    ? { verification: { google: siteConfig.seo.googleSiteVerification } }
    : {}),
};

const openGraphBase = {
  type: "website",
  locale: openGraphLocale(siteConfig.locale),
  siteName: siteConfig.name,
} as const;

/** Defaults of the root layout, for pages that export no metadata of their own (such as the 404). */
export const rootMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.seo.title,
    template: `%s${TITLE_SEPARATOR}${siteConfig.name}`,
  },
  description: siteConfig.seo.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.author.name, url: siteConfig.author.url }],
  creator: siteConfig.author.name,
  // Tools show many figures: keep iOS from turning them into phone links.
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    ...openGraphBase,
    title: siteConfig.seo.title,
    description: siteConfig.seo.description,
    images: socialImages(undefined),
  },
  twitter: { card: "summary_large_image" },
  ...crawling,
};

/** Metadata of a page: title, description, canonical, social cards and indexing. */
export function buildMetadata({
  title,
  description,
  path,
  image,
}: PageSeo): Metadata {
  const url = canonicalUrl(path);
  return {
    title: { absolute: pageTitle(title) },
    description,
    alternates: { canonical: url },
    openGraph: {
      ...openGraphBase,
      url,
      title,
      description,
      images: socialImages(image),
    },
    // Without `images`, the card falls back to the Open Graph image.
    twitter: { card: "summary_large_image", title, description },
    ...crawling,
  };
}
