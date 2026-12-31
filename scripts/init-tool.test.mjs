// @vitest-environment node
import { execFileSync, spawnSync } from "node:child_process";
import {
  cpSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import * as prettier from "prettier";
import { afterEach, describe, expect, test } from "vitest";
import { TEMPLATE_SLUG } from "./init/transform.mjs";

// The script only does I/O, so it runs for real as a child process on a copy of the files it reads and writes.
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const COPIED = [
  "package.json",
  "README.md",
  "src/config/site.ts",
  "src/styles/theme.css",
  "scripts/init-tool.mjs",
  "scripts/init/transform.mjs",
  "scripts/init/README.template.md",
];
const TARGETS = [
  "package.json",
  "src/config/site.ts",
  "src/styles/theme.css",
  "README.md",
];
const BASE_IDENTITY = [
  "--name",
  "Demo Tool",
  "--description",
  "A small demo tool.",
  "--color",
  "#7c3aed",
];
const IDENTITY = [
  ...BASE_IDENTITY,
  "--repo",
  "https://github.com/someone/demo-tool",
];

const projects = [];

afterEach(() => {
  for (const dir of projects.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

function git(cwd, ...args) {
  execFileSync(
    "git",
    ["-c", "user.name=Test", "-c", "user.email=test@example.invalid", ...args],
    { cwd, stdio: "ignore" },
  );
}

/** A throwaway copy of the template, committed to a fresh repository unless `repository` is false. */
function createProject({ repository = true } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "init-tool-"));
  projects.push(dir);
  for (const file of COPIED) {
    cpSync(join(ROOT, file), join(dir, file), { recursive: true });
  }
  // The script formats with the project's Prettier; a link avoids installing it again.
  symlinkSync(
    join(ROOT, "node_modules"),
    join(dir, "node_modules"),
    "junction",
  );
  writeFileSync(join(dir, ".gitignore"), "/node_modules\n");
  // A project made from the template already has its own name, which makes the script refuse to run, and may
  // already use the color these tests ask for: start every copy from the template name and another color.
  const packageJson = join(dir, "package.json");
  const manifest = JSON.parse(readFileSync(packageJson, "utf8"));
  writeFileSync(
    packageJson,
    `${JSON.stringify({ ...manifest, name: TEMPLATE_SLUG }, null, 2)}\n`,
  );
  const theme = join(dir, "src/styles/theme.css");
  writeFileSync(
    theme,
    readFileSync(theme, "utf8").replace(
      /--primary: #[\da-f]+;/i,
      "--primary: #0f766e;",
    ),
  );
  // A published project turns indexing on; the template ships with it off.
  const site = join(dir, "src/config/site.ts");
  writeFileSync(
    site,
    readFileSync(site, "utf8").replace(/\bindexing: true\b/, "indexing: false"),
  );
  if (repository) {
    git(dir, "init", "--quiet");
    git(dir, "add", "--all");
    git(dir, "commit", "--quiet", "--message", "template");
  }
  return dir;
}

function run(dir, ...args) {
  const result = spawnSync(
    process.execPath,
    [join(dir, "scripts/init-tool.mjs"), ...args],
    { cwd: dir, encoding: "utf8", input: "" },
  );
  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
  };
}

const snapshot = (dir) =>
  TARGETS.map((file) => readFileSync(join(dir, file), "utf8"));

describe("init:tool", () => {
  test("prints the usage with --help", () => {
    const { status, stdout } = run(createProject(), "--help");

    expect(status).toBe(0);
    expect(stdout).toMatch(/^Usage: pnpm run init:tool/);
  });

  test("rejects unknown flags and missing values without writing", () => {
    const dir = createProject();
    const before = snapshot(dir);

    const unknown = run(dir, "--nope");
    expect(unknown.status).toBe(1);
    expect(unknown.stderr).toMatch(/^init:tool: .*\nRun with --help/);

    const missing = run(dir, "--yes", "--name", "Demo Tool");
    expect(missing.status).toBe(1);
    expect(missing.stderr).toContain("Missing --description.");

    const invalid = run(dir, "--yes", ...IDENTITY, "--url", "http://demo.dev");
    expect(invalid.status).toBe(1);
    expect(invalid.stderr).toContain("--url: ");

    expect(snapshot(dir)).toEqual(before);
  });

  test("asks for flags and --yes when there is no terminal to prompt in", () => {
    const { status, stderr } = run(createProject(), "--name", "Demo Tool");

    expect(status).toBe(1);
    expect(stderr).toContain("No interactive terminal");
  });

  test("a dry run lists the files it would change and writes nothing", () => {
    const dir = createProject();
    const before = snapshot(dir);

    const { status, stdout } = run(dir, "--yes", "--dry-run", ...IDENTITY);

    expect(status).toBe(0);
    expect(stdout).toContain("Dry run, nothing was written.");
    for (const file of TARGETS) expect(stdout).toContain(`  ${file}`);
    expect(snapshot(dir)).toEqual(before);
  });

  test("writes the new identity, formatted, and refuses to run twice", async () => {
    const dir = createProject();
    // Without --repo the URL comes from the "origin" remote.
    git(dir, "remote", "add", "origin", "git@github.com:someone/demo-tool.git");

    const { status, stdout } = run(dir, "--yes", ...BASE_IDENTITY);

    expect(status).toBe(0);
    expect(stdout).toMatch(/^Updated:\n/);
    expect(stdout).toContain("`seo.indexing` is false");
    const [packageJson, site, theme, readme] = snapshot(dir);
    expect(JSON.parse(packageJson).name).toBe("demo-tool");
    expect(site).toContain('name: "Demo Tool"');
    expect(site).toContain('url: "https://demo-tool.vercel.app"');
    expect(site).toContain(
      'repositoryUrl: "https://github.com/someone/demo-tool"',
    );
    expect(theme).toContain("--primary: #7c3aed;");
    expect(readme).toMatch(/^# Demo Tool\n\nA small demo tool\.\n/);
    for (const file of TARGETS) {
      const path = join(dir, file);
      const text = readFileSync(path, "utf8");
      expect(await prettier.check(text, { filepath: path }), file).toBe(true);
    }

    git(dir, "commit", "--quiet", "--all", "--message", "init");
    const again = run(dir, "--yes", ...IDENTITY);
    expect(again.status).toBe(1);
    expect(again.stderr).toContain("already initialized");
  });

  test("protects uncommitted changes and folders outside Git unless forced", () => {
    const dirty = createProject();
    writeFileSync(join(dirty, "README.md"), "# Work in progress\n");
    const blocked = run(dirty, "--yes", ...IDENTITY);
    expect(blocked.status).toBe(1);
    expect(blocked.stderr).toContain("uncommitted changes");
    expect(blocked.stderr).toContain("README.md");
    expect(readFileSync(join(dirty, "README.md"), "utf8")).toBe(
      "# Work in progress\n",
    );

    const outside = createProject({ repository: false });
    expect(run(outside, "--yes", ...IDENTITY).stderr).toContain(
      "not a Git repository",
    );
    const forced = run(outside, "--yes", "--force", "--dry-run", ...IDENTITY);
    expect(forced.status).toBe(0);
    expect(forced.stdout).toContain("Dry run, nothing was written.");
  });
});
