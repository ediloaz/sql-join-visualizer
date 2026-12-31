import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { siteConfig } from "@/config/site";
import { DICTIONARIES } from "@/i18n/dictionaries";

// `next/font` calls only work inside the Next.js compiler, not in Vitest.
vi.mock("./fonts", () => ({
  textFont: { variable: "font-text" },
  headingFont: { variable: "font-heading" },
  codeFont: { variable: "font-code" },
}));

/** Reports every observed element once, as browsers do on `observe`. */
class ImmediateResizeObserver {
  constructor(private readonly callback: ResizeObserverCallback) {}
  observe() {
    this.callback([], this as unknown as ResizeObserver);
  }
  disconnect() {}
  unobserve() {}
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", ImmediateResizeObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const { default: EnglishLayout } = await import("./(en)/layout");
const { default: Home } = await import("./(en)/page");
const { default: SpanishLayout } = await import("./(es)/layout");
const { default: SpanishHome } = await import("./(es)/es/page");
const { default: NotFound } = await import("./not-found");

const PAGES = {
  en: () => (
    <EnglishLayout>
      <Home />
    </EnglishLayout>
  ),
  es: () => (
    <SpanishLayout>
      <SpanishHome />
    </SpanishLayout>
  ),
} as const;

describe.each(["en", "es"] as const)("the %s page", (lang) => {
  const t = DICTIONARIES[lang];

  function renderPage() {
    render(PAGES[lang](), { container: document });
  }

  test("is a document in its language with one heading", () => {
    renderPage();

    expect(document.documentElement.lang).toBe(lang);
    expect(
      screen.getByRole("heading", { level: 1, name: t.page.title }),
    ).toBeDefined();
  });

  test("the skip link jumps to the main content", () => {
    renderPage();

    const skip = screen.getByRole("link", { name: t.chrome.skipToContent });
    expect(skip.getAttribute("href")).toBe(`#${screen.getByRole("main").id}`);
  });

  test("header and footer read the configuration in the page's language", () => {
    renderPage();

    const banner = screen.getByRole("banner");
    expect(
      within(banner)
        .getByRole("link", { name: siteConfig.shortName })
        .getAttribute("href"),
    ).toBe(lang === "en" ? "/" : "/es");
    expect(
      within(banner).getByRole("group", { name: t.chrome.theme.legend }),
    ).toBeDefined();

    const footer = screen.getByRole("contentinfo");
    expect(
      within(footer)
        .getByRole("link", {
          name: `${t.chrome.footer.madeBy} ${siteConfig.author.name}`,
        })
        .getAttribute("href"),
    ).toBe(siteConfig.author.url);
    expect(
      within(footer)
        .getByRole("link", { name: t.chrome.footer.sourceCode })
        .getAttribute("href"),
    ).toBe(siteConfig.repositoryUrl);
    for (const { label, href } of t.chrome.footerLinks) {
      expect(
        within(footer).getByRole("link", { name: label }).getAttribute("href"),
      ).toBe(href);
    }
    expect(footer.textContent).toContain(String(new Date().getFullYear()));
  });

  test("the language switch marks this page and links to both", () => {
    renderPage();

    const nav = screen.getByRole("navigation", {
      name: t.chrome.language.legend,
    });
    const english = within(nav).getByRole("link", { name: "English" });
    const spanish = within(nav).getByRole("link", { name: "Español" });
    expect(english.getAttribute("href")).toBe("/");
    expect(spanish.getAttribute("href")).toBe("/es");
    expect(
      (lang === "en" ? english : spanish).getAttribute("aria-current"),
    ).toBe("page");
  });

  test("the questions are on the page and in its FAQPage", () => {
    renderPage();

    for (const { question } of t.faq.items) {
      expect(screen.getByText(question)).toBeDefined();
    }
    const graphs = [
      ...document.querySelectorAll('script[type="application/ld+json"]'),
    ].map((script) => JSON.parse(script.textContent ?? "{}"));
    const types = graphs.flatMap((graph: { "@graph": { "@type": string }[] }) =>
      graph["@graph"].map((node) => node["@type"]),
    );
    expect(types.sort()).toEqual(["FAQPage", "WebApplication", "WebSite"]);
  });
});

test("every language links the footer to the configured places", () => {
  const hrefs = siteConfig.footerLinks.map(({ href }) => href);
  for (const t of Object.values(DICTIONARIES)) {
    expect(t.chrome.footerLinks.map(({ href }) => href)).toEqual(hrefs);
  }
});

test("the 404 is a whole document that leads to both languages", () => {
  render(<NotFound />, { container: document });

  expect(document.documentElement.lang).toBe("en");
  expect(
    screen.getByRole("heading", {
      level: 1,
      name: DICTIONARIES.en.notFound.title,
    }),
  ).toBeDefined();
  expect(
    screen
      .getByRole("link", { name: DICTIONARIES.en.notFound.back })
      .getAttribute("href"),
  ).toBe("/");
  expect(
    screen
      .getByRole("link", { name: DICTIONARIES.es.notFound.back })
      .getAttribute("href"),
  ).toBe("/es");
});
