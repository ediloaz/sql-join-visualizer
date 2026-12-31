import { render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { siteConfig } from "@/config/site";
import { en } from "@/i18n/en";

// `next/font` calls only work inside the Next.js compiler, not in Vitest.
vi.mock("./fonts", () => ({
  textFont: { variable: "font-text" },
  headingFont: { variable: "font-heading" },
  codeFont: { variable: "font-code" },
}));

const { default: RootLayout } = await import("./layout");
const { default: Home } = await import("./page");

function renderHome() {
  render(
    <RootLayout>
      <Home />
    </RootLayout>,
    { container: document },
  );
}

test("renders the home page inside a document in the configured locale", () => {
  renderHome();

  expect(document.documentElement.lang).toBe(siteConfig.locale);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
});

test("the skip link jumps to the main content", () => {
  renderHome();

  const skip = screen.getByRole("link", { name: en.chrome.skipToContent });
  expect(skip.getAttribute("href")).toBe(`#${screen.getByRole("main").id}`);
});

test("header and footer read the site configuration", () => {
  renderHome();

  const banner = screen.getByRole("banner");
  expect(
    within(banner)
      .getByRole("link", { name: siteConfig.shortName })
      .getAttribute("href"),
  ).toBe("/");
  expect(
    within(banner).getByRole("group", { name: en.chrome.theme.legend }),
  ).toBeDefined();

  const footer = screen.getByRole("contentinfo");
  expect(
    within(footer)
      .getByRole("link", {
        name: `${en.chrome.footer.madeBy} ${siteConfig.author.name}`,
      })
      .getAttribute("href"),
  ).toBe(siteConfig.author.url);
  expect(
    within(footer)
      .getByRole("link", { name: en.chrome.footer.sourceCode })
      .getAttribute("href"),
  ).toBe(siteConfig.repositoryUrl);
  for (const { label, href } of siteConfig.footerLinks) {
    expect(
      within(footer).getByRole("link", { name: label }).getAttribute("href"),
    ).toBe(href);
  }
  expect(footer.textContent).toContain(String(new Date().getFullYear()));
});
