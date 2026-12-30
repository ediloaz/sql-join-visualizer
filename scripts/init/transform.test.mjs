// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  FIELDS,
  InitError,
  TEMPLATE_SLUG,
  isTemplatePackage,
  isTemplateRepository,
  parseColor,
  parseLocale,
  parseName,
  parseRepositoryUrl,
  parseSlug,
  parseUrl,
  readPrimaryColor,
  readSiteString,
  renderReadme,
  repositoryUrlFromRemote,
  resolveIdentity,
  slugify,
  transformPackageJson,
  transformSiteConfig,
  transformTheme,
} from "./transform.mjs";

const projectFile = (path) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

const sources = {
  packageJson: projectFile("package.json"),
  site: projectFile("src/config/site.ts"),
  theme: projectFile("src/styles/theme.css"),
  readmeTemplate: projectFile("scripts/init/README.template.md"),
};

const identity = {
  name: "Demo Tool",
  slug: "demo-tool",
  description: "Una herramienta de prueba.",
  url: "https://demo.example.com",
  locale: "en-US",
  primaryColor: "#7c3aed",
  seoTitle: "Demo Tool: try it",
  seoDescription: "Description for search results.",
  repositoryUrl: "https://github.com/owner/demo-tool",
};

const SITE_PATHS = {
  name: "name",
  slug: "slug",
  description: "description",
  url: "url",
  locale: "locale",
  primaryColor: "theme.primaryColor",
  seoTitle: "seo.title",
  seoDescription: "seo.description",
  repositoryUrl: "repositoryUrl",
};

describe("validators", () => {
  test("accept valid values and normalize them", () => {
    expect(parseName("  Demo Tool ")).toBe("Demo Tool");
    expect(parseSlug("demo-tool-2")).toBe("demo-tool-2");
    expect(parseUrl("https://Demo.Example.com/")).toBe(
      "https://demo.example.com",
    );
    expect(parseRepositoryUrl("https://github.com/owner/repo.git/")).toBe(
      "https://github.com/owner/repo",
    );
    expect(parseLocale("es-cr")).toBe("es-CR");
    expect(parseLocale("en")).toBe("en");
    expect(parseColor("#0F766E")).toBe("#0f766e");
    expect(parseColor("#abc")).toBe("#abc");
  });

  test.each([
    [parseName, "", /required/],
    [parseName, "Line\nbreak", /single line/],
    [parseName, "x".repeat(61), /at most 60/],
    [parseSlug, "Demo Tool", /kebab-case/],
    [parseSlug, "demo--tool", /kebab-case/],
    [parseSlug, "-demo", /kebab-case/],
    [parseUrl, "demo.example.com", /absolute URL/],
    [parseUrl, "http://demo.example.com", /https/],
    [parseUrl, "https://demo.example.com/app", /without a path/],
    [parseUrl, "https://demo.example.com/?x=1", /query/],
    [parseRepositoryUrl, "https://github.com", /point to a repository/],
    [parseLocale, "es_CR", /BCP 47/],
    [parseLocale, "", /BCP 47/],
    [parseColor, "teal", /hex color/],
    [parseColor, "#12345", /hex color/],
  ])("%o rejects %j", (parse, value, message) => {
    expect(() => parse(value)).toThrow(InitError);
    expect(() => parse(value)).toThrow(message);
  });
});

test.each([
  ["Demo Tool", "demo-tool"],
  ["Calculadora de Aguinaldo", "calculadora-de-aguinaldo"],
  ["  ¡Conversor ÑU 2.0!  ", "conversor-nu-2-0"],
  ["!!!", ""],
])("slugify(%j) suggests %j", (name, slug) => {
  expect(slugify(name)).toBe(slug);
});

describe("repositoryUrlFromRemote", () => {
  test.each([
    ["git@github.com:owner/my-tool.git", "https://github.com/owner/my-tool"],
    [
      "https://github.com/owner/my-tool.git",
      "https://github.com/owner/my-tool",
    ],
    [
      "ssh://git@github.com:22/owner/my-tool.git",
      "https://github.com/owner/my-tool",
    ],
    [
      "https://gitlab.com/group/sub/my-tool/",
      "https://gitlab.com/group/sub/my-tool",
    ],
  ])("maps %s to %s", (remote, url) => {
    expect(repositoryUrlFromRemote(remote)).toBe(url);
  });

  test.each(["C:\\repos\\my-tool", "/home/me/my-tool", "file:///tmp/x", ""])(
    "returns null for %j",
    (remote) => {
      expect(repositoryUrlFromRemote(remote)).toBeNull();
    },
  );

  test("recognizes the template repository", () => {
    expect(
      isTemplateRepository(`https://github.com/owner/${TEMPLATE_SLUG}`),
    ).toBe(true);
    expect(isTemplateRepository("https://github.com/owner/my-tool")).toBe(
      false,
    );
  });
});

describe("resolveIdentity", () => {
  const context = {
    locale: "es-CR",
    primaryColor: "#0f766e",
    repositoryUrl: "https://github.com/owner/demo-tool",
  };

  test("fills the optional answers with sensible defaults", () => {
    expect(
      resolveIdentity({ name: "Demo Tool", description: "Short." }, context),
    ).toEqual({
      name: "Demo Tool",
      slug: "demo-tool",
      description: "Short.",
      url: "https://demo-tool.vercel.app",
      locale: "es-CR",
      primaryColor: "#0f766e",
      seoTitle: "Demo Tool",
      seoDescription: "Short.",
      repositoryUrl: "https://github.com/owner/demo-tool",
    });
  });

  test("prefers the flags over the defaults", () => {
    const flags = Object.fromEntries(
      FIELDS.map((field) => [field.flag, identity[field.key]]),
    );
    expect(resolveIdentity(flags, context)).toEqual(identity);
  });

  test("names the flag that is missing or invalid", () => {
    expect(() => resolveIdentity({ name: "Demo Tool" }, context)).toThrow(
      "Missing --description.",
    );
    expect(() =>
      resolveIdentity({ name: "Demo", description: "D.", repo: undefined }, {}),
    ).toThrow("Missing --locale.");
    expect(() =>
      resolveIdentity(
        { name: "Demo", description: "D.", url: "http://x.com" },
        context,
      ),
    ).toThrow("--url: URL must use https.");
  });
});

describe("package.json", () => {
  test("only the name changes", () => {
    const next = JSON.parse(
      transformPackageJson(sources.packageJson, identity),
    );
    expect(next).toEqual({
      ...JSON.parse(sources.packageJson),
      name: "demo-tool",
    });
  });

  test("detects the template by its name", () => {
    expect(isTemplatePackage(`{ "name": "${TEMPLATE_SLUG}" }`)).toBe(true);
    expect(isTemplatePackage('{ "name": "demo-tool" }')).toBe(false);
    expect(() => isTemplatePackage("{")).toThrow(InitError);
  });
});

describe("src/config/site.ts", () => {
  test("rewrites every identity field of the real config", () => {
    const next = transformSiteConfig(sources.site, identity);
    for (const [key, path] of Object.entries(SITE_PATHS)) {
      expect(readSiteString(next, path)).toBe(identity[key]);
    }
    expect(readSiteString(next, "shortName")).toBe("Demo Tool");
    expect(readSiteString(next, "country")).toBe("US");
  });

  test("leaves everything else as it was", () => {
    const next = transformSiteConfig(sources.site, identity);
    expect(readSiteString(next, "author.name")).toBe(
      readSiteString(sources.site, "author.name"),
    );
    const outsideConfig = (text) => text.slice(text.indexOf("\n};"));
    expect(outsideConfig(next)).toBe(outsideConfig(sources.site));
    expect(next.slice(0, next.indexOf("export const siteConfig"))).toBe(
      sources.site.slice(0, sources.site.indexOf("export const siteConfig")),
    );
  });

  test("keeps the country when the locale has no region", () => {
    const next = transformSiteConfig(sources.site, {
      ...identity,
      locale: "en",
    });
    expect(readSiteString(next, "country")).toBe(
      readSiteString(sources.site, "country"),
    );
  });

  const fixture = `export const siteConfig: SiteConfig = {
  // A comment with "quotes", a { brace and name: "decoy".
  name: 'It\\'s "quoted"',
  description:
    "A value that Prettier wrapped onto its own line.",
  author: { name: "Author", url: "https://example.com" },
  links: [{ name: "In an array" }],
  /* name: "decoy" */
  seo: {
    title: "Title",
  },
};
`;

  test("reads direct properties only, in inline and multi-line objects", () => {
    expect(readSiteString(fixture, "name")).toBe(`It's "quoted"`);
    expect(readSiteString(fixture, "description")).toBe(
      "A value that Prettier wrapped onto its own line.",
    );
    expect(readSiteString(fixture, "author.name")).toBe("Author");
    expect(readSiteString(fixture, "seo.title")).toBe("Title");
  });

  test("writes JSON-escaped strings", () => {
    const next = transformSiteConfig(
      `export const siteConfig = {
  name: "", shortName: "", slug: "", description: "", url: "", locale: "",
  country: "", repositoryUrl: "", seo: { title: "", description: "" },
  theme: { primaryColor: "" },
};`,
      { ...identity, name: 'Say "hi"' },
    );
    expect(next).toContain('name: "Say \\"hi\\""');
    expect(readSiteString(next, "name")).toBe('Say "hi"');
  });

  test.each([
    ["export const other = {};", "siteConfig", /must export/],
    [fixture, "missing", /`siteConfig.missing` to be a string/],
    [fixture, "seo", /`siteConfig.seo` to be a string/],
    [fixture, "name.first", /`siteConfig.name.first` to be an object/],
    ['export const siteConfig = { name: "open', "name", /unterminated string/],
    ["export const siteConfig = { /* open", "name", /unterminated comment/],
    ['export const siteConfig = { seo: { title: "x" }', "name", /unclosed/],
  ])("fails clearly on an unexpected shape (%#)", (source, path, message) => {
    expect(() => readSiteString(source, path)).toThrow(message);
  });
});

describe("src/styles/theme.css", () => {
  test("rewrites only the hex value of --primary", () => {
    const next = transformTheme(sources.theme, "#7c3aed");
    expect(readPrimaryColor(next)).toBe("#7c3aed");
    expect(next.replace("#7c3aed", "")).toBe(
      sources.theme.replace(readPrimaryColor(sources.theme), ""),
    );
    expect(next).toContain("--color-primary: var(--primary);");
  });

  test.each([
    [":root { --color-primary: #fff; }", /found 0/],
    [":root { --primary: #fff; } .dark { --primary: #000; }", /found 2/],
  ])("needs exactly one --primary hex value: %j", (css, message) => {
    expect(() => readPrimaryColor(css)).toThrow(message);
  });
});

describe("README", () => {
  test("renders every placeholder of the template", () => {
    const readme = renderReadme(sources.readmeTemplate, identity);
    expect(readme).toMatch(/^# Demo Tool\n/);
    expect(readme).toContain(identity.description);
    expect(readme).toContain(identity.url);
    expect(readme).not.toMatch(/\{\{|\}\}/);
  });

  test("rejects unknown placeholders", () => {
    expect(() => renderReadme("# {{ title }}", identity)).toThrow(
      "unknown placeholder {{ title }}",
    );
  });
});
