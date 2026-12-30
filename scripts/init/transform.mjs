/**
 * Pure validators and text transformations behind `pnpm run init:tool`: text in, text out, no I/O.
 */

/** Package name of the untouched template: a project that still has it has not been initialized. */
export const TEMPLATE_SLUG = "ediloaz-toolkit-template";

export const LIMITS = {
  name: 60,
  slug: 60,
  description: 160,
  seoTitle: 70,
  seoDescription: 160,
};

/** An expected failure (invalid input, unexpected file shape): its message is meant for the user. */
export class InitError extends Error {
  name = "InitError";
}

// Validators: each one returns the normalized value or throws an InitError that says what to fix.

/**
 * @param {string} label
 * @param {number} max
 * @returns {(value: string) => string}
 */
function textParser(label, max) {
  return (value) => {
    const text = String(value ?? "").trim();
    if (!text) throw new InitError(`${label} is required.`);
    if (/\p{Cc}/u.test(text)) {
      throw new InitError(`${label} must be a single line of text.`);
    }
    if (text.length > max) {
      throw new InitError(
        `${label} must be at most ${max} characters (it has ${text.length}).`,
      );
    }
    return text;
  };
}

export const parseName = textParser("Name", LIMITS.name);
export const parseDescription = textParser("Description", LIMITS.description);
export const parseSeoTitle = textParser("SEO title", LIMITS.seoTitle);
export const parseSeoDescription = textParser(
  "SEO description",
  LIMITS.seoDescription,
);

/** @param {string} value */
export function parseSlug(value) {
  const slug = String(value ?? "").trim();
  if (!slug) throw new InitError("Slug is required.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > LIMITS.slug) {
    throw new InitError(
      `Slug must be kebab-case (lowercase letters, digits and single hyphens, up to ${LIMITS.slug} characters), e.g. "my-tool". Got "${slug}".`,
    );
  }
  return slug;
}

/**
 * @param {string} label
 * @param {string} value
 * @param {string} example
 */
function parseHttpsUrl(label, value, example) {
  const text = String(value ?? "").trim();
  if (!text) throw new InitError(`${label} is required.`);
  let url;
  try {
    url = new URL(text);
  } catch {
    throw new InitError(
      `${label} must be an absolute URL, e.g. "${example}". Got "${text}".`,
    );
  }
  if (url.protocol !== "https:") {
    throw new InitError(`${label} must use https. Got "${text}".`);
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new InitError(
      `${label} must not include credentials, a query or a hash. Got "${text}".`,
    );
  }
  return url;
}

/** Production URL: an https origin, returned without the trailing slash. */
export function parseUrl(value) {
  const url = parseHttpsUrl("URL", value, "https://tool.example.com");
  if (url.pathname !== "/") {
    throw new InitError(
      `URL must be the site origin, without a path, e.g. "https://tool.example.com". Got "${value}".`,
    );
  }
  return url.origin;
}

/** Repository web URL, returned without a trailing slash or `.git`. */
export function parseRepositoryUrl(value) {
  const url = parseHttpsUrl(
    "Repository URL",
    value,
    "https://github.com/owner/my-tool",
  );
  const path = url.pathname.replace(/\/+$/, "").replace(/\.git$/, "");
  if (!path) {
    throw new InitError(
      `Repository URL must point to a repository, e.g. "https://github.com/owner/my-tool". Got "${value}".`,
    );
  }
  return `${url.origin}${path}`;
}

/** BCP 47 locale, returned in its canonical form (`es-cr` → `es-CR`). */
export function parseLocale(value) {
  const text = String(value ?? "").trim();
  let canonical;
  try {
    [canonical] = Intl.getCanonicalLocales(text);
  } catch {
    // An invalid tag throws a RangeError; the message below says what is expected.
  }
  if (!text || !canonical) {
    throw new InitError(
      `Locale must be a BCP 47 language tag, e.g. "es-CR" or "en". Got "${text}".`,
    );
  }
  return canonical;
}

/** Hex color with 3 or 6 digits, returned in lowercase. */
export function parseColor(value) {
  const text = String(value ?? "").trim();
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(text)) {
    throw new InitError(
      `Color must be a hex color, e.g. "#0f766e". Got "${text}".`,
    );
  }
  return text.toLowerCase();
}

/** Kebab-case slug suggested from a name: `"Calculadora de Aguinaldo"` → `"calculadora-de-aguinaldo"`. */
export function slugify(name) {
  return String(name ?? "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LIMITS.slug)
    .replace(/-+$/, "");
}

/**
 * Web URL of a Git remote (`git@github.com:owner/repo.git` → `https://github.com/owner/repo`), or `null`
 * when the remote is not a hosted repository (a local path, for example).
 */
export function repositoryUrlFromRemote(remote) {
  const text = String(remote ?? "").trim();
  const scp = /^[\w.-]+@([\w.-]+):(?!\/)(.+)$/.exec(text);
  let host;
  let path;
  if (scp) {
    [, host, path] = scp;
  } else {
    let url;
    try {
      url = new URL(text);
    } catch {
      return null;
    }
    if (url.protocol === "https:" || url.protocol === "http:") {
      host = url.host;
    } else if (url.protocol === "ssh:" || url.protocol === "git:") {
      host = url.hostname;
    } else {
      return null;
    }
    path = url.pathname;
  }
  path = path
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.git$/, "")
    .replace(/\/+$/, "");
  return path ? `https://${host}/${path}` : null;
}

/** Whether a repository URL points to the template itself, which a derived project must not keep. */
export function isTemplateRepository(repositoryUrl) {
  return repositoryUrl.split("/").at(-1) === TEMPLATE_SLUG;
}

/**
 * The questions of `init:tool`, in order. `fallback` suggests a value from the previous answers and the
 * current project (`context`).
 *
 * @typedef {{ locale?: string, primaryColor?: string, repositoryUrl?: string }} Context
 * @typedef {Record<string, string>} Identity
 * @type {ReadonlyArray<{ key: string, flag: string, question: string, parse: (value: string) => string,
 *   fallback?: (answers: Identity, context: Context) => string | undefined }>}
 */
export const FIELDS = [
  { key: "name", flag: "name", question: "Tool name", parse: parseName },
  {
    key: "slug",
    flag: "slug",
    question: "Slug (package name)",
    parse: parseSlug,
    fallback: (answers) => slugify(answers.name),
  },
  {
    key: "description",
    flag: "description",
    question: "Short description",
    parse: parseDescription,
  },
  {
    key: "url",
    flag: "url",
    question: "Production URL",
    parse: parseUrl,
    fallback: (answers) => `https://${answers.slug}.vercel.app`,
  },
  {
    key: "locale",
    flag: "locale",
    question: "Locale (BCP 47)",
    parse: parseLocale,
    fallback: (_, context) => context.locale,
  },
  {
    key: "primaryColor",
    flag: "color",
    question: "Primary color (hex)",
    parse: parseColor,
    fallback: (_, context) => context.primaryColor,
  },
  {
    key: "seoTitle",
    flag: "seo-title",
    question: "SEO title",
    parse: parseSeoTitle,
    fallback: (answers) => answers.name,
  },
  {
    key: "seoDescription",
    flag: "seo-description",
    question: "SEO description",
    parse: parseSeoDescription,
    fallback: (answers) => answers.description,
  },
  {
    key: "repositoryUrl",
    flag: "repo",
    question: "Repository URL",
    parse: parseRepositoryUrl,
    fallback: (_, context) => context.repositoryUrl,
  },
];

/**
 * Identity from flags and defaults, without asking: the non-interactive mode.
 *
 * @param {Record<string, string | undefined>} flags
 * @param {Context} context
 * @returns {Identity}
 */
export function resolveIdentity(flags, context) {
  /** @type {Identity} */
  const answers = {};
  for (const field of FIELDS) {
    const value = flags[field.flag] ?? field.fallback?.(answers, context);
    if (value === undefined || value === "") {
      throw new InitError(`Missing --${field.flag}.`);
    }
    try {
      answers[field.key] = field.parse(value);
    } catch (error) {
      if (error instanceof InitError) {
        throw new InitError(`--${field.flag}: ${error.message}`);
      }
      throw error;
    }
  }
  return answers;
}

// package.json

/** Whether a package.json still carries the template identity. */
export function isTemplatePackage(packageJson) {
  return parsePackageJson(packageJson).name === TEMPLATE_SLUG;
}

function parsePackageJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new InitError("package.json is not valid JSON.");
  }
}

/** @param {string} packageJson @param {Identity} identity */
export function transformPackageJson(packageJson, identity) {
  const pkg = parsePackageJson(packageJson);
  pkg.name = identity.slug;
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

// src/config/site.ts: string properties of the exported `siteConfig` object, addressed by path ("seo.title").

const SITE_FILE = "src/config/site.ts";

function skipString(source, start) {
  const quote = source[start];
  for (let index = start + 1; index < source.length; index += 1) {
    if (source[index] === "\\") index += 1;
    else if (source[index] === quote) return index;
  }
  throw new InitError(`${SITE_FILE} has an unterminated string.`);
}

function skipComment(source, start) {
  const end = source.startsWith("//", start)
    ? source.indexOf("\n", start)
    : source.indexOf("*/", start + 2) + 1;
  if (end <= 0)
    throw new InitError(`${SITE_FILE} has an unterminated comment.`);
  return end;
}

/**
 * Direct properties of the object literal that opens at `open`, as key → index where the value starts.
 *
 * @returns {Map<string, number>}
 */
function objectProperties(source, open) {
  const properties = new Map();
  const keyPattern = /([A-Za-z_$][\w$]*)\s*:\s*/y;
  let depth = 0;
  let expectKey = true;
  for (let index = open + 1; index < source.length; index += 1) {
    const char = source[index];
    if (/\s/.test(char)) continue;
    if (source.startsWith("//", index) || source.startsWith("/*", index)) {
      index = skipComment(source, index);
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      index = skipString(source, index);
    } else if ("{[(".includes(char)) {
      depth += 1;
    } else if ("}])".includes(char)) {
      if (depth === 0) return properties;
      depth -= 1;
    } else if (depth === 0 && char === ",") {
      expectKey = true;
      continue;
    } else if (depth === 0 && expectKey) {
      keyPattern.lastIndex = index;
      const match = keyPattern.exec(source);
      if (match) {
        properties.set(match[1], keyPattern.lastIndex);
        index = keyPattern.lastIndex - 1;
      }
    }
    expectKey = false;
  }
  throw new InitError(`${SITE_FILE} has an unclosed object.`);
}

/** Start and end (exclusive) of the string literal at `path`. */
function locateString(source, path) {
  const root = /export const siteConfig\b[^=]*=\s*\{/.exec(source);
  if (!root) {
    throw new InitError(
      `${SITE_FILE} must export \`const siteConfig = { … }\`.`,
    );
  }
  let open = root.index + root[0].length - 1;
  const keys = path.split(".");
  for (const [position, key] of keys.entries()) {
    const start = objectProperties(source, open).get(key);
    const isLast = position === keys.length - 1;
    const expected = isLast ? `"'` : "{";
    if (start === undefined || !expected.includes(source[start])) {
      throw new InitError(
        `${SITE_FILE}: expected \`siteConfig.${path}\` to be ${isLast ? "a string" : "an object"} literal.`,
      );
    }
    if (isLast) return [start, skipString(source, start) + 1];
    open = start;
  }
  throw new InitError(`${SITE_FILE}: empty property path.`);
}

function unquote(literal) {
  const inner = literal.slice(1, -1);
  const json =
    literal[0] === '"'
      ? literal
      : `"${inner.replace(/\\'/g, "'").replace(/(?<!\\)"/g, '\\"')}"`;
  try {
    return JSON.parse(json);
  } catch {
    throw new InitError(`${SITE_FILE}: cannot read the string ${literal}.`);
  }
}

/** Value of the string property at `path` (e.g. `"seo.title"`) of `siteConfig`. */
export function readSiteString(source, path) {
  const [start, end] = locateString(source, path);
  return unquote(source.slice(start, end));
}

function writeSiteString(source, path, value) {
  const [start, end] = locateString(source, path);
  return `${source.slice(0, start)}${JSON.stringify(value)}${source.slice(end)}`;
}

/** @param {string} source @param {Identity} identity */
export function transformSiteConfig(source, identity) {
  const updates = [
    ["name", identity.name],
    ["shortName", identity.name],
    ["slug", identity.slug],
    ["description", identity.description],
    ["url", identity.url],
    ["locale", identity.locale],
    ["repositoryUrl", identity.repositoryUrl],
    ["seo.title", identity.seoTitle],
    ["seo.description", identity.seoDescription],
    ["theme.primaryColor", identity.primaryColor],
  ];
  const { region } = new Intl.Locale(identity.locale);
  if (region && /^[A-Z]{2}$/.test(region)) updates.push(["country", region]);
  return updates.reduce(
    (text, [path, value]) => writeSiteString(text, path, value),
    source,
  );
}

// src/styles/theme.css: the hex value of the `--primary` token.

const PRIMARY_TOKEN = /(?<![\w-])(--primary\s*:\s*)(#[0-9a-f]{3,8})\b/gi;

function primaryTokenMatch(css) {
  const matches = [...css.matchAll(PRIMARY_TOKEN)];
  if (matches.length !== 1) {
    throw new InitError(
      `src/styles/theme.css must declare exactly one hex value for --primary (found ${matches.length}).`,
    );
  }
  return matches[0];
}

export function readPrimaryColor(css) {
  return primaryTokenMatch(css)[2].toLowerCase();
}

export function transformTheme(css, primaryColor) {
  const match = primaryTokenMatch(css);
  const start = match.index + match[1].length;
  return `${css.slice(0, start)}${primaryColor}${css.slice(start + match[2].length)}`;
}

// README.md: rendered from scripts/init/README.template.md, whose `{{key}}` placeholders name identity keys.

/** @param {string} template @param {Identity} identity */
export function renderReadme(template, identity) {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (placeholder, key) => {
    if (!Object.hasOwn(identity, key)) {
      throw new InitError(
        `scripts/init/README.template.md has an unknown placeholder ${placeholder}.`,
      );
    }
    return identity[key];
  });
}
