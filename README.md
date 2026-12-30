# Ediloaz Toolkit Template

A GitHub template for small, fast and accessible web tools (calculators, converters, viewers, developer utilities) built
with Next.js. One command replaces the template identity; what is left is a statically generated site with SEO, a design
system, tests and CI already wired, plus a demo you can delete in a minute.

[![CI](https://github.com/ediloaz/ediloaz-toolkit-template/actions/workflows/ci.yml/badge.svg)](https://github.com/ediloaz/ediloaz-toolkit-template/actions/workflows/ci.yml)

<p>
  <img src="docs/screenshots/desktop-light.webp" alt="Desktop view in the light theme: the percentage calculator demo with its three modes, the inputs and the result card with copy, share and WhatsApp actions" width="72%">
  <img src="docs/screenshots/mobile-light.webp" alt="Mobile view in the light theme: the demo heading, the mode picker and the inputs" width="24%">
</p>
<p>
  <img src="docs/screenshots/desktop-dark.webp" alt="Desktop view in the dark theme: the same calculator with the result card" width="72%">
  <img src="docs/screenshots/mobile-dark.webp" alt="Mobile view in the dark theme: the demo heading, the mode picker and the inputs" width="24%">
</p>

## Features

- **One source of identity.** Name, URLs, locale, SEO copy, footer links, feature flags and the brand color live in
  `src/config/site.ts`. Metadata, footer, sitemap, robots, social image, icons, manifest and JSON-LD read from it.
- **`pnpm run init:tool`.** An interactive script (or flags, for scripts and agents) that rewrites that identity,
  `package.json`, the brand color and this README for the new tool. It validates every value, refuses to overwrite
  uncommitted work and never touches files it does not own.
- **Static by default.** Every route is prerendered; Server Components everywhere except the few interactive pieces. No
  environment variables, middleware, Route Handlers or Server Actions.
- **Design system.** CSS tokens on Tailwind CSS with light and dark themes (follows the system, remembers the choice, no
  flash), self-hosted fonts and small components: buttons, inputs, number input, select, toggle, cards, result card,
  alerts, accordion, empty and error states, copy and share buttons.
- **Technical SEO.** Metadata API, canonical URLs, Open Graph and Twitter cards with an image generated from the config,
  sitemap, robots, icons, web manifest and JSON-LD (`WebSite`, `WebApplication`, `BreadcrumbList`, `FAQPage`) that only
  describes visible content. Nothing is indexed until you opt in (see [SEO and indexing](#seo-and-indexing)).
- **Utilities.** Number, currency, percent and date formatting with `Intl`, clipboard, Web Share with a copy fallback,
  WhatsApp links, typed URL state and safe `localStorage`, all framework-free and tree-shakeable.
- **Accessible.** WCAG 2.2 AA target: skip link, visible focus, full keyboard use, labelled fields with readable errors,
  44 px touch targets, `prefers-reduced-motion` and no horizontal scroll from 320 px.
- **Quality gates.** Vitest and Testing Library with coverage thresholds, ESLint, Prettier and strict TypeScript, run by
  GitHub Actions on every push and pull request; Dependabot groups monthly updates.

Measured on the production build of the demo: Lighthouse mobile **97 / 100 / 100 / 100** (performance, accessibility,
best practices, SEO; median of five runs with indexing enabled) and **0 axe violations** at 320 to 1280 px in both themes.

## Start a new tool

Requires Node.js 24 (see `.nvmrc`), pnpm 10 (`corepack enable` installs the pinned version) and, for the one-liner, an
authenticated [GitHub CLI](https://cli.github.com/).

Click **Use this template** on GitHub, or:

```bash
gh repo create ediloaz/my-new-tool --public --template ediloaz/ediloaz-toolkit-template --clone
cd my-new-tool
pnpm install
pnpm run init:tool
pnpm dev
```

Then open http://localhost:3000.

`init:tool` asks for the name, slug, description, production URL, locale, brand color, SEO title and SEO description, and
takes the repository URL from the `origin` remote. Commit the result:

```bash
git add -A
git commit -m "chore: initialize my-new-tool"
```

Without prompts (every question has a flag; `--dry-run` lists the files it would change):

```bash
pnpm run init:tool --name "My New Tool" --description "Converts anything into something else." \
  --url https://my-new-tool.ediloaz.com --locale es-CR --color "#7c3aed" --yes
```

It runs once: a second run, or a run over uncommitted changes in the files it writes, stops unless you pass `--force`.
`pnpm run init:tool --help` lists every option.

## Make it yours

- **Identity and copy:** `src/config/site.ts` (the fields `init:tool` does not ask for, such as author, footer links,
  feature flags and indexing, are edited there by hand).
- **Look:** `--primary` in `src/styles/theme.css` drives every color, hover state, tint and focus ring in both themes.
  The faces are in `src/app/fonts.ts`; the generated social image and icons use the two static `.woff` files named in
  `src/seo/social-image.tsx`, so replace those too when you change fonts.
- **Pages:** add a route under `src/app/`, export `metadata = buildMetadata({ title, description, path })` from
  `@/seo/metadata` and list the path in `src/seo/routes.ts` so the sitemap includes it.
- **Logic:** pure, typed functions go in `src/domain/` with their tests; ESLint keeps React and Next.js out of it.

### Replace the demo

The percentage calculator lives only at `/` and touches nothing else:

1. Delete `src/components/demo/`, `src/domain/percentage.ts` and `src/domain/percentage.test.ts`.
2. Build your tool in `src/app/page.tsx`. `ToolLayout` (`@/components/layout/tool-layout`) provides the heading, tool,
   results, info, FAQ and related-tools zones; keep the `metadata` export and the `WebSite` JSON-LD.
3. Replace or delete `docs/screenshots/`.

A minimal home that still passes lint, tests and the build:

```tsx
import { JsonLd } from "@/components/shared/json-ld";
import { Container } from "@/components/ui/container";
import { PageHeading } from "@/components/ui/page-heading";
import { siteConfig } from "@/config/site";
import { buildMetadata } from "@/seo/metadata";
import { websiteNode } from "@/seo/structured-data";

export const metadata = buildMetadata({
  title: siteConfig.seo.title,
  description: siteConfig.seo.description,
  path: "/",
});

export default function Home() {
  return (
    <Container className="py-16">
      <PageHeading
        title={siteConfig.name}
        description={siteConfig.description}
      />
      <JsonLd nodes={[websiteNode()]} />
    </Container>
  );
}
```

## SEO and indexing

Search engines see the site only when **both** keys are on:

1. `seo.indexing: true` in `src/config/site.ts`, and
2. the build is a Vercel production deploy (`VERCEL_ENV=production`, which Vercel sets on its own).

Until then every page carries `noindex, nofollow`, `robots.txt` disallows everything and the sitemap is empty. That
keeps the template, preview deploys and local builds out of search results, even after the flag is on. Set
`seo.googleSiteVerification` to publish the Search Console verification tag.

## Deploy on Vercel

1. In Vercel, **Add New → Project** and import the repository. The **Next.js** preset is detected; no build settings or
   environment variables are needed.
2. `main` is the production branch; every pull request gets a preview URL, never indexed.
3. Optional: add your domain under **Settings → Domains** and make `url` in `src/config/site.ts` match it.
4. When the site is ready to be found, set `seo.indexing: true` and push to `main`. Check that
   `https://<your-domain>/robots.txt` now shows `Allow: /` and a `Sitemap:` line.

## Scripts and tests

| Command              | What it does                                         |
| -------------------- | ---------------------------------------------------- |
| `pnpm dev`           | Start the development server                         |
| `pnpm build`         | Build for production (every route static)            |
| `pnpm start`         | Serve the production build                           |
| `pnpm run init:tool` | Replace the template identity (once, after creating) |
| `pnpm lint`          | Run ESLint                                           |
| `pnpm format`        | Format every file with Prettier                      |
| `pnpm format:check`  | Check formatting without writing                     |
| `pnpm typecheck`     | Type-check without emitting                          |
| `pnpm test`          | Run the test suite once                              |
| `pnpm test:coverage` | Run the suite with coverage thresholds (as CI does)  |

The tests cover the configuration, `init:tool` (its pure transformations and the script itself, run as a child process),
the utilities, the SEO builders, the theme and the components, and the demo end to end. CI runs install, lint, format
check, type check, coverage and build.

## Project structure

```
src/
  app/          Routes, metadata, sitemap, robots, manifest, generated icons and social image
  components/   ui/ primitives · layout/ header, footer, tool layout · shared/ theme, SEO, share · demo/
  config/       site.ts: the identity of the site
  domain/       Pure, framework-free logic of the tool
  lib/          Framework-free utilities: formatting, clipboard, share, URL state, storage
  seo/          Indexing switch, metadata and JSON-LD builders, route registry
  styles/       Tokens (theme.css), base styles and self-hosted fonts
scripts/        init:tool and the README it renders
```

More on where each piece goes and the conventions in [DEVELOPMENT.md](DEVELOPMENT.md).

## Stack

Next.js (App Router, static generation) · React · TypeScript (`strict`) · Tailwind CSS · Lucide icons · Vitest and React
Testing Library · ESLint and Prettier · GitHub Actions · pnpm · Vercel.

## License

The code is released under the [MIT License](LICENSE).

The fonts in `src/styles/fonts` (Figtree and Bricolage Grotesque) are licensed under the SIL Open Font License 1.1; their
license files sit next to them.
