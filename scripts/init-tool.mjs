/**
 * `pnpm run init:tool`: replaces the template identity with the one of the new tool. This file only does
 * I/O (arguments, prompts, Git, files); the validation and the rewriting live in `./init/transform.mjs`.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { stdin, stdout } from "node:process";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  FIELDS,
  InitError,
  isTemplatePackage,
  isTemplateRepository,
  readPrimaryColor,
  readSiteString,
  renderReadme,
  repositoryUrlFromRemote,
  resolveIdentity,
  transformPackageJson,
  transformSiteConfig,
  transformTheme,
} from "./init/transform.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const README_TEMPLATE = "scripts/init/README.template.md";
const TARGETS = {
  packageJson: "package.json",
  site: "src/config/site.ts",
  theme: "src/styles/theme.css",
  readme: "README.md",
};

const HELP = `Usage: pnpm run init:tool [options]

Replaces the template identity in package.json, src/config/site.ts, the primary color of
src/styles/theme.css and README.md. Asks for each value unless --yes is given.

Options:
  --name <text>              Tool name (required with --yes)
  --slug <kebab-case>        Package name and id (default: from the name)
  --description <text>       Short description (required with --yes)
  --url <https-origin>       Production URL (default: https://<slug>.vercel.app)
  --locale <bcp-47>          Locale, e.g. es-CR or en (default: the current one)
  --color <hex>              Primary color, e.g. #0f766e (default: the current one)
  --seo-title <text>         Title in search results (default: the name)
  --seo-description <text>   Description in search results (default: the description)
  --repo <https-url>         Repository URL (default: from the "origin" Git remote)
  -y, --yes                  Use the flags and the defaults without asking
      --dry-run              List the files that would change, without writing them
      --force                Run even if the project is already initialized or the files have
                             uncommitted changes
  -h, --help                 Show this help

Example:
  pnpm run init:tool --name "Demo Tool" --description "A small demo tool." --yes
`;

function parseCliArgs(argv) {
  const options = Object.fromEntries(
    FIELDS.map((field) => [field.flag, { type: "string" }]),
  );
  return parseArgs({
    args: argv[0] === "--" ? argv.slice(1) : argv,
    options: {
      ...options,
      yes: { type: "boolean", short: "y" },
      "dry-run": { type: "boolean" },
      force: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
    strict: true,
    allowPositionals: false,
  }).values;
}

function read(file) {
  return readFileSync(join(ROOT, file), "utf8");
}

/** Output of a Git command run in the project, or `null` when Git or the repository is missing. */
function git(args) {
  try {
    return execFileSync("git", args, {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trimEnd();
  } catch {
    return null;
  }
}

function assertSafeToRun(packageJson, force) {
  if (force) return;
  if (!isTemplatePackage(packageJson)) {
    throw new InitError(
      "This project is already initialized (package.json no longer has the template name). Use --force to run it again.",
    );
  }
  if (git(["rev-parse", "--is-inside-work-tree"]) !== "true") {
    throw new InitError(
      "This folder is not a Git repository, so uncommitted changes cannot be protected. Use --force to run anyway.",
    );
  }
  const changed = git([
    "status",
    "--porcelain",
    "--untracked-files=all",
    "--",
    ...Object.values(TARGETS),
  ]);
  if (changed) {
    throw new InitError(
      `These files have uncommitted changes:\n${changed}\nCommit or stash them first, or use --force.`,
    );
  }
}

function detectRepositoryUrl() {
  const remote = git(["remote", "get-url", "origin"]);
  const url = remote ? repositoryUrlFromRemote(remote) : null;
  return url && !isTemplateRepository(url) ? url : undefined;
}

async function ask(flags, context) {
  if (!stdin.isTTY) {
    throw new InitError(
      "No interactive terminal: pass the values as flags and add --yes.",
    );
  }
  const prompt = createInterface({ input: stdin, output: stdout });
  // Ctrl+C or the end of the input closes the prompt: cancel instead of leaving a question pending.
  const closed = new AbortController();
  prompt.once("close", () => closed.abort());
  prompt.on("SIGINT", () => prompt.close());
  const question = async (text) => {
    try {
      return (await prompt.question(text, { signal: closed.signal })).trim();
    } catch (error) {
      if (closed.signal.aborted) {
        throw new InitError("Cancelled: nothing was written.");
      }
      throw error;
    }
  };
  try {
    const answers = {};
    for (const field of FIELDS) {
      const suggestion =
        flags[field.flag] ?? field.fallback?.(answers, context) ?? "";
      for (;;) {
        const hint = suggestion ? ` (${suggestion})` : "";
        const reply = await question(`${field.question}${hint}: `);
        try {
          answers[field.key] = field.parse(reply || suggestion);
          break;
        } catch (error) {
          if (!(error instanceof InitError)) throw error;
          stdout.write(`  ${error.message}\n`);
        }
      }
    }
    const confirm = await question("Apply these changes? (Y/n) ");
    return /^(y|yes|)$/i.test(confirm) ? answers : null;
  } finally {
    prompt.close();
  }
}

/** Formats with the project's Prettier so the result passes `pnpm format:check`; unformatted if unavailable. */
async function loadFormatter() {
  let prettier;
  try {
    prettier = await import("prettier");
  } catch {
    stdout.write("Prettier is not installed: run `pnpm format` afterwards.\n");
    return (_, text) => text;
  }
  return async (file, text) => {
    const path = join(ROOT, file);
    try {
      const config = await prettier.resolveConfig(path);
      return await prettier.format(text, { ...config, filepath: path });
    } catch (error) {
      stdout.write(
        `Could not format ${file} (${error.message}): run \`pnpm format\` afterwards.\n`,
      );
      return text;
    }
  };
}

async function main() {
  const flags = parseCliArgs(process.argv.slice(2));
  if (flags.help) {
    stdout.write(HELP);
    return;
  }

  const current = Object.fromEntries(
    Object.entries(TARGETS).map(([key, file]) => [key, read(file)]),
  );
  assertSafeToRun(current.packageJson, flags.force);

  const context = {
    locale: readSiteString(current.site, "locale"),
    primaryColor: readPrimaryColor(current.theme),
    repositoryUrl: detectRepositoryUrl(),
  };
  const identity = flags.yes
    ? resolveIdentity(flags, context)
    : await ask(flags, context);
  if (!identity) {
    stdout.write("Nothing changed.\n");
    return;
  }

  const next = {
    packageJson: transformPackageJson(current.packageJson, identity),
    site: transformSiteConfig(current.site, identity),
    theme: transformTheme(current.theme, identity.primaryColor),
    readme: renderReadme(read(README_TEMPLATE), identity),
  };
  const format = await loadFormatter();
  const changes = [];
  for (const [key, file] of Object.entries(TARGETS)) {
    const text = await format(file, next[key]);
    if (text !== current[key]) changes.push([file, text]);
  }

  if (flags["dry-run"]) {
    stdout.write(
      changes.length
        ? `Dry run, nothing was written. Would update:\n${changes.map(([file]) => `  ${file}`).join("\n")}\n`
        : "Dry run: nothing would change.\n",
    );
    return;
  }
  if (!changes.length) {
    stdout.write("Nothing changed: the project already has this identity.\n");
    return;
  }
  for (const [file, text] of changes) writeFileSync(join(ROOT, file), text);
  stdout.write(
    `Updated:\n${changes.map(([file]) => `  ${file}`).join("\n")}\n\nReview the changes and commit them.\n`,
  );
  if (/\bindexing:\s*false\b/.test(next.site)) {
    stdout.write(
      "Search engines will not index the site while `seo.indexing` is false in src/config/site.ts:\n" +
        "set it to true when the production site is ready.\n",
    );
  }
}

main().catch((error) => {
  if (
    error instanceof InitError ||
    error?.code?.startsWith?.("ERR_PARSE_ARGS")
  ) {
    process.stderr.write(
      `init:tool: ${error.message}\nRun with --help for usage.\n`,
    );
  } else {
    process.stderr.write(`${error?.stack ?? error}\n`);
  }
  process.exitCode = 1;
});
