// @vitest-environment node
import { afterEach, describe, expect, test, vi } from "vitest";
import { generateImageMetadata } from "@/app/icon";
import manifest from "@/app/manifest";
import { siteConfig, type SiteConfig } from "@/config/site";
import { brandPalette, mixOklab, textOn } from "./brand-colors";
import { isIndexableBuild } from "./indexing";
import {
  buildMetadata,
  canonicalUrl,
  GENERATED_SOCIAL_IMAGE,
  openGraphLocale,
  pageTitle,
} from "./metadata";
import { indexableRoutes } from "./routes";
import {
  breadcrumbNode,
  faqNode,
  jsonLdGraph,
  serializeJsonLd,
  webApplicationNode,
  websiteNode,
} from "./structured-data";

const origin = siteConfig.url;

/** Loads robots, sitemap and metadata again, as a build with this flag and this environment would. */
async function buildWith(
  seo: Partial<SiteConfig["seo"]>,
  vercelEnv: string | undefined,
) {
  vi.resetModules();
  vi.stubEnv("VERCEL_ENV", vercelEnv);
  vi.doMock("@/config/site", async (importOriginal) => {
    const actual = await importOriginal<typeof import("@/config/site")>();
    return {
      ...actual,
      siteConfig: {
        ...actual.siteConfig,
        seo: { ...actual.siteConfig.seo, ...seo },
      },
    };
  });
  const [robots, sitemap, metadata] = await Promise.all([
    import("@/app/robots"),
    import("@/app/sitemap"),
    import("./metadata"),
  ]);
  return {
    robots: robots.default(),
    sitemap: sitemap.default(),
    page: metadata.buildMetadata({
      title: "Guía",
      description: "…",
      path: "/guia",
    }),
    root: metadata.rootMetadata,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.doUnmock("@/config/site");
  vi.resetModules();
});

describe("indexing", () => {
  test.each([
    [true, "production", true],
    [true, "preview", false],
    [true, "development", false],
    [true, undefined, false],
    [false, "production", false],
    [false, undefined, false],
  ])("indexing %s with VERCEL_ENV=%s → %s", (indexing, env, expected) => {
    expect(isIndexableBuild(indexing, env)).toBe(expected);
  });

  test("the published site opts in to indexing (previews stay out by the second key)", () => {
    expect(siteConfig.seo.indexing).toBe(true);
  });

  test.each([
    ["the default build", { indexing: false }, undefined],
    ["a production build without the flag", { indexing: false }, "production"],
    ["a preview with the flag", { indexing: true }, "preview"],
    ["a local build with the flag", { indexing: true }, undefined],
  ])(
    "%s blocks robots, empties the sitemap and asks for noindex",
    async (_, seo, env) => {
      const build = await buildWith(seo, env);

      expect(build.robots).toEqual({
        rules: { userAgent: "*", disallow: "/" },
      });
      expect(build.sitemap).toEqual([]);
      expect(build.page.robots).toEqual({ index: false, follow: false });
      expect(build.root.robots).toEqual({ index: false, follow: false });
    },
  );

  test("a production build with the flag opens robots and lists the registry", async () => {
    const build = await buildWith({ indexing: true }, "production");

    expect(build.robots).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: `${origin}/sitemap.xml`,
    });
    expect(build.sitemap.map(({ url }) => url)).toEqual(
      indexableRoutes.map(({ path }) => new URL(path, origin).href),
    );
    expect(build.page.robots).toEqual({ index: true, follow: true });
  });

  test("the Search Console token is published only when configured", async () => {
    expect((await buildWith({}, undefined)).page.verification).toBeUndefined();

    const build = await buildWith(
      { googleSiteVerification: "abc123" },
      undefined,
    );
    expect(build.page.verification).toEqual({ google: "abc123" });
    expect(build.root.verification).toEqual({ google: "abc123" });
  });
});

describe("routes", () => {
  test("both languages are indexable", () => {
    expect(indexableRoutes.map(({ path }) => path)).toEqual(["/", "/es"]);
  });

  test("the registry holds unique clean paths", () => {
    const paths = indexableRoutes.map(({ path }) => path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of paths) {
      expect(path).toMatch(/^\/[^?#]*$/);
    }
  });
});

describe("buildMetadata", () => {
  const metadata = buildMetadata({
    title: "Calculadora",
    description: "Calculá porcentajes.",
    path: "/calculadora?monto=100#resultado",
  });

  test("the canonical is absolute and drops parameters and hash", () => {
    expect(metadata.alternates?.canonical).toBe(`${origin}/calculadora`);
    expect(metadata.openGraph).toMatchObject({ url: `${origin}/calculadora` });
  });

  test("the title carries the site name once", () => {
    expect(metadata.title).toEqual({
      absolute: `Calculadora · ${siteConfig.name}`,
    });
    expect(pageTitle(`Todo sobre ${siteConfig.name.toUpperCase()}`)).toBe(
      `Todo sobre ${siteConfig.name.toUpperCase()}`,
    );
  });

  test("social cards use the page copy, the locale and the generated image", () => {
    expect(metadata.description).toBe("Calculá porcentajes.");
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      locale: openGraphLocale(siteConfig.locale),
      siteName: siteConfig.name,
      title: "Calculadora",
      description: "Calculá porcentajes.",
      images: [GENERATED_SOCIAL_IMAGE],
    });
    expect(metadata.twitter).toEqual({
      card: "summary_large_image",
      title: "Calculadora",
      description: "Calculá porcentajes.",
    });
  });

  test("a page image replaces the generated one", () => {
    const withImage = buildMetadata({
      title: "Guía",
      description: "…",
      path: "/guia",
      image: "/guia.png",
    });
    expect(withImage.openGraph).toMatchObject({
      images: [{ url: "/guia.png" }],
    });
  });

  test("the home page keeps a title that already names the site", () => {
    const home = buildMetadata({
      title: siteConfig.seo.title,
      description: siteConfig.seo.description,
      path: "/",
    });
    expect(home.title).toEqual({ absolute: siteConfig.seo.title });
    expect(home.alternates?.canonical).toBe(`${origin}/`);
  });

  test("a page in another language names itself, its locale and its alternates", () => {
    const spanish = buildMetadata({
      title: "Visualizador SQL JOIN | INNER JOIN vs LEFT JOIN",
      description: "Entendé los JOIN.",
      path: "/es",
      locale: "es",
      siteName: "Visualizador SQL JOIN",
      languages: { en: "/", es: "/es", "x-default": "/" },
    });

    expect(spanish.title).toEqual({
      absolute: "Visualizador SQL JOIN | INNER JOIN vs LEFT JOIN",
    });
    expect(spanish.alternates).toEqual({
      canonical: `${origin}/es`,
      languages: {
        en: `${origin}/`,
        es: `${origin}/es`,
        "x-default": `${origin}/`,
      },
    });
    expect(spanish.openGraph).toMatchObject({
      locale: "es",
      alternateLocale: ["en"],
      siteName: "Visualizador SQL JOIN",
      url: `${origin}/es`,
    });
    expect(pageTitle("Guía", { locale: "es", name: "Visualizador" })).toBe(
      "Guía · Visualizador",
    );
  });

  test("a page with its own image file lists no image, so the file is used", () => {
    const withFile = buildMetadata({
      title: "Guía",
      description: "…",
      path: "/guia",
      imageFile: true,
    });
    expect(withFile.openGraph).not.toHaveProperty("images");
  });

  test("a page without alternates publishes only its canonical", () => {
    expect(metadata.alternates).toEqual({ canonical: `${origin}/calculadora` });
    expect(metadata.openGraph).not.toHaveProperty("alternateLocale");
  });

  test("a URL of another site is not a canonical", () => {
    expect(() => canonicalUrl("https://example.com/x")).toThrow(
      /path of this site/,
    );
  });

  test.each([
    ["es-CR", "es_CR"],
    ["en", "en"],
    ["zh-Hant-TW", "zh_TW"],
  ])("Open Graph locale of %s is %s", (locale, expected) => {
    expect(openGraphLocale(locale)).toBe(expected);
  });
});

describe("structured data", () => {
  test("the website node names the site at its canonical home", () => {
    expect(websiteNode()).toEqual({
      "@type": "WebSite",
      "@id": `${origin}/#website`,
      url: `${origin}/`,
      name: siteConfig.name,
      inLanguage: siteConfig.locale,
      author: {
        "@type": "Person",
        name: siteConfig.author.name,
        url: siteConfig.author.url,
      },
    });
  });

  test("the application is free, belongs to the website and claims no rating", () => {
    const node = webApplicationNode({
      path: "/calculadora?x=1",
      name: "Calculadora",
      description: "Calculá porcentajes.",
    });
    expect(node).toMatchObject({
      "@type": "WebApplication",
      url: `${origin}/calculadora`,
      applicationCategory: "UtilitiesApplication",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0" },
      isPartOf: { "@id": `${origin}/#website` },
    });
    expect(node).not.toHaveProperty("aggregateRating");
    expect(node).not.toHaveProperty("review");
  });

  test("nodes can name the languages they are published in", () => {
    expect(websiteNode({ inLanguage: ["en", "es"] })).toMatchObject({
      inLanguage: ["en", "es"],
    });
    expect(
      webApplicationNode({
        path: "/es",
        name: "Visualizador",
        description: "…",
        category: "EducationalApplication",
        inLanguage: "es",
      }),
    ).toMatchObject({
      url: `${origin}/es`,
      applicationCategory: "EducationalApplication",
      inLanguage: "es",
    });
  });

  test("breadcrumbs number their items with absolute URLs", () => {
    expect(
      breadcrumbNode([
        { name: "Inicio", path: "/" },
        { name: "Guía", path: "/guia" },
      ]),
    ).toEqual({
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Inicio",
          item: `${origin}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Guía",
          item: `${origin}/guia`,
        },
      ],
    });
  });

  test("the FAQ node repeats the questions and answers", () => {
    const faqs = [
      { question: "¿Es gratis?", answer: "Sí." },
      { question: "¿Guarda datos?", answer: "No." },
    ];
    expect(faqNode(faqs)).toEqual({
      "@type": "FAQPage",
      mainEntity: faqs.map(({ question, answer }) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    });
  });

  test("a graph carries the schema.org context", () => {
    expect(jsonLdGraph([websiteNode()])).toEqual({
      "@context": "https://schema.org",
      "@graph": [websiteNode()],
    });
  });

  test("serialization cannot close the script tag and keeps the data", () => {
    const data = { name: "</script><!-- & \u2028" };
    const json = serializeJsonLd(data);
    expect(json).not.toMatch(/[<>&\u2028]/);
    expect(json).toBe(
      '{"name":"\\u003c/script\\u003e\\u003c!-- \\u0026 \\u2028"}',
    );
    expect(JSON.parse(json)).toEqual(data);
  });
});

describe("brand colors", () => {
  test("text on the brand follows the rule of --on-primary", () => {
    expect(textOn("#0f766e")).toBe("#ffffff");
    expect(textOn("#000")).toBe("#ffffff");
    expect(textOn("#f5b400")).toBe("#0d0d0d");
    expect(textOn("#ffffff")).toBe("#0d0d0d");
  });

  test("mixing in Oklab goes from the base to the color", () => {
    expect(mixOklab("#0f766e", "#ffffff", 1)).toBe("#0f766e");
    expect(mixOklab("#0f766e", "#ffffff", 0)).toBe("#ffffff");
    expect(mixOklab("#000000", "#ffffff", 0.5)).toBe("#636363");
  });

  test("the palette normalizes the brand and tints the neutrals", () => {
    const palette = brandPalette("#0F766E");
    expect(palette.primary).toBe("#0f766e");
    expect(palette.canvas).not.toBe("#fafaf9");
    expect(brandPalette("#abc").primary).toBe("#aabbcc");
  });

  test("an invalid color fails loudly", () => {
    expect(() => textOn("teal")).toThrow(/hex color/);
  });
});

describe("web manifest", () => {
  test("installs with the site identity and the brand colors", () => {
    const palette = brandPalette(siteConfig.theme.primaryColor);

    expect(manifest()).toMatchObject({
      name: siteConfig.name,
      short_name: siteConfig.shortName,
      lang: siteConfig.locale,
      start_url: "/",
      display: "standalone",
      background_color: palette.canvas,
      theme_color: palette.primary,
    });
  });

  test("lists only the large generated icons, at the paths Next serves", () => {
    const generated = new Map(
      generateImageMetadata().map(({ id, size }) => [`/icon/${id}`, size]),
    );
    const icons = manifest().icons ?? [];

    expect(icons.map((icon) => icon.sizes)).toEqual(["192x192", "512x512"]);
    for (const icon of icons) {
      const size = generated.get(icon.src);
      expect(size, icon.src).toBeDefined();
      expect(icon.sizes).toBe(`${size?.width}x${size?.height}`);
    }
  });
});
