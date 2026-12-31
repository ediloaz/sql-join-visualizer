import { siteConfig } from "@/config/site";
import { canonicalUrl } from "./metadata";

/**
 * schema.org nodes for JSON-LD. Publish one only on a page whose visible content says the same: structured data that
 * the page does not show is what search engines penalize. `Breadcrumbs` and `FaqList` emit theirs next to what they
 * render, so the two cannot drift.
 */
export type JsonLdNode = { readonly [key: string]: unknown };

/** One step of a breadcrumb trail. */
export interface Crumb {
  readonly name: string;
  readonly path: string;
}

/** A question and its plain-text answer, shown on the page and published as `FAQPage`. */
export interface Faq {
  readonly question: string;
  readonly answer: string;
}

const websiteId = `${canonicalUrl("/")}#website`;

const author = {
  "@type": "Person",
  name: siteConfig.author.name,
  url: siteConfig.author.url,
} as const;

/** Several nodes in one document; they reference each other by `@id`. */
export function jsonLdGraph(nodes: readonly JsonLdNode[]): JsonLdNode {
  return { "@context": "https://schema.org", "@graph": nodes };
}

/** The site itself, for the home page: its name is the brand every page shows. */
export function websiteNode({
  inLanguage = siteConfig.locale,
}: {
  /** Language of the site, or every language it is published in. */
  inLanguage?: string | readonly string[];
} = {}): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": websiteId,
    url: canonicalUrl("/"),
    name: siteConfig.name,
    inLanguage,
    author,
  };
}

export interface WebApplicationInput {
  readonly path: string;
  readonly name: string;
  readonly description: string;
  /** A schema.org category, such as `FinanceApplication` or `UtilitiesApplication`. */
  readonly category?: string;
  /** Currency of the zero price. */
  readonly priceCurrency?: string;
  /** Language of the page; the site's locale when absent. */
  readonly inLanguage?: string;
}

/** A free tool that runs in the browser. No rating or reviews: claim only what the page shows. */
export function webApplicationNode({
  path,
  name,
  description,
  category = "UtilitiesApplication",
  priceCurrency = "USD",
  inLanguage = siteConfig.locale,
}: WebApplicationInput): JsonLdNode {
  const url = canonicalUrl(path);
  return {
    "@type": "WebApplication",
    "@id": `${url}#app`,
    url,
    name,
    description,
    applicationCategory: category,
    operatingSystem: "Any",
    inLanguage,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency },
    author,
    isPartOf: { "@id": websiteId },
  };
}

/** The trail of a page, from the home page to the page itself (the last crumb). */
export function breadcrumbNode(crumbs: readonly Crumb[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: canonicalUrl(crumb.path),
    })),
  };
}

/** The questions and answers exactly as the page shows them. */
export function faqNode(faqs: readonly Faq[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

const unsafeInScript: Readonly<Record<string, string>> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

/** JSON for an inline `<script>`: no text can close the tag or open a comment, and the JSON stays equal. */
export function serializeJsonLd(data: JsonLdNode): string {
  return JSON.stringify(data).replace(
    /[<>&\u2028\u2029]/g,
    (char) => unsafeInScript[char] ?? char,
  );
}
