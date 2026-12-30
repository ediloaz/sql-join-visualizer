// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { absoluteUrl, siteConfig, siteDomain } from "./site";

const themeCss = readFileSync(
  new URL("../styles/theme.css", import.meta.url),
  "utf8",
);

function expectAbsoluteHttpsUrl(value: string) {
  expect(new URL(value).protocol).toBe("https:");
}

describe("siteConfig", () => {
  test("uses an https origin without a trailing slash", () => {
    const url = new URL(siteConfig.url);
    expect(url.protocol).toBe("https:");
    expect(siteConfig.url).toBe(url.origin);
  });

  test("uses a canonical BCP 47 locale and an ISO country code", () => {
    expect(Intl.getCanonicalLocales(siteConfig.locale)).toEqual([
      siteConfig.locale,
    ]);
    expect(siteConfig.country).toMatch(/^[A-Z]{2}$/);
  });

  test("uses a kebab-case slug", () => {
    expect(siteConfig.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  test("links to absolute https URLs", () => {
    [
      siteConfig.author.url,
      siteConfig.repositoryUrl,
      ...siteConfig.footerLinks.map((link) => link.href),
    ].forEach(expectAbsoluteHttpsUrl);
  });

  test("keeps search snippets within the lengths search engines show", () => {
    expect(siteConfig.seo.title.length).toBeLessThanOrEqual(70);
    expect(siteConfig.seo.description.length).toBeLessThanOrEqual(160);
  });

  test("mirrors the primary color token of the theme", () => {
    expect(siteConfig.theme.primaryColor).toMatch(
      /^#[0-9a-f]{3}(?:[0-9a-f]{3})?$/,
    );
    expect(themeCss).toContain(`--primary: ${siteConfig.theme.primaryColor};`);
  });
});

describe("derived values", () => {
  test("siteDomain is the host of the production URL", () => {
    expect(`https://${siteDomain}`).toBe(siteConfig.url);
  });

  test("absoluteUrl resolves site paths against the production URL", () => {
    expect(absoluteUrl()).toBe(`${siteConfig.url}/`);
    expect(absoluteUrl("/about?x=1")).toBe(`${siteConfig.url}/about?x=1`);
  });
});
