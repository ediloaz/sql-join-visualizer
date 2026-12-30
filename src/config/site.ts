/**
 * Identity of the site: the single source for metadata, footer, sitemap, robots, social images,
 * manifest and structured data. `pnpm run init:tool` rewrites the identity fields; edit the rest by hand.
 */

export interface FooterLink {
  readonly label: string;
  readonly href: string;
}

export interface SiteConfig {
  readonly name: string;
  readonly shortName: string;
  /** Kebab-case id, also the package name. */
  readonly slug: string;
  readonly description: string;
  /** Production origin: `https`, no trailing slash. */
  readonly url: string;
  /** BCP 47 tag, also the document language. */
  readonly locale: string;
  /** ISO 3166-1 alpha-2 code of the audience. */
  readonly country: string;
  readonly author: { readonly name: string; readonly url: string };
  readonly repositoryUrl: string;
  readonly seo: {
    readonly title: string;
    readonly description: string;
    /** Absolute path or URL of a fixed social image; the generated one is used when absent. */
    readonly ogImage?: string;
    /** Search engines index the site only when this is `true` and the build is a production deploy. */
    readonly indexing: boolean;
    readonly googleSiteVerification?: string;
  };
  readonly footerLinks: readonly FooterLink[];
  readonly features: {
    readonly themeToggle: boolean;
    readonly share: boolean;
  };
  readonly theme: {
    /** Mirrors `--primary` in `src/styles/theme.css`, for places that cannot read CSS (social images, manifest). */
    readonly primaryColor: string;
  };
}

export const siteConfig: SiteConfig = {
  name: "Ediloaz Toolkit",
  shortName: "Toolkit",
  slug: "ediloaz-toolkit-template",
  description:
    "Plantilla para crear herramientas web rápidas, accesibles y fáciles de mantener.",
  url: "https://ediloaz-toolkit-template.vercel.app",
  locale: "es-CR",
  country: "CR",
  author: { name: "Edisson López", url: "https://ediloaz.com" },
  repositoryUrl: "https://github.com/ediloaz/ediloaz-toolkit-template",
  seo: {
    title: "Ediloaz Toolkit Template: base para herramientas web",
    description:
      "Plantilla de Next.js para crear herramientas web rápidas, accesibles y con buen SEO, lista para personalizar.",
    indexing: false,
  },
  footerLinks: [{ label: "Más herramientas", href: "https://ediloaz.com" }],
  features: { themeToggle: true, share: true },
  theme: { primaryColor: "#0f766e" },
};

/** Host of the production URL, e.g. `tool.example.com`. */
export const siteDomain = new URL(siteConfig.url).host;

/** Primary language subtag of the locale, e.g. `es`. */
export const siteLanguage = new Intl.Locale(siteConfig.locale).language;

/** Absolute URL of a site path, e.g. `absoluteUrl("/about")`. */
export function absoluteUrl(path = "/"): string {
  return new URL(path, siteConfig.url).href;
}
