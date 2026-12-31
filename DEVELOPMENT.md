# Development

How the project is laid out and the few rules that keep it small. Setup and scripts are in the [README](README.md).

## Architecture

A statically generated Next.js site (App Router). Every page is prerendered at build time and served from the CDN; the
browser only hydrates the interactive islands. There is no backend, database, middleware, Route Handler or Server
Action, and `pnpm dev` / `pnpm build` need no environment variables.

```
src/app/                 Metadata files (sitemap, robots, manifest, icon, opengraph-image) and the 404
src/app/(en), (es)/      One layout per language, each rendering the whole document with its `<html lang>`
src/i18n/                Typed dictionaries (`en.ts`, `es.ts`) and the route of each language
src/config/site.ts       Identity of the site: the single source of truth
src/components/ui/       Design-system primitives (Button, Input, Card, Accordion…)
src/components/layout/   Header, footer, skip link and ToolLayout
src/components/shared/   Cross-cutting pieces: theme, JSON-LD, breadcrumbs, FAQ, copy and share
src/domain/              Pure logic of the tool, with its tests
src/lib/                 Framework-free utilities (format, clipboard, share, url-params, storage)
src/seo/                 Indexing switch, metadata and JSON-LD builders, route registry, social image
src/styles/              theme.css (tokens), base.css and the self-hosted fonts
scripts/                 init:tool, its pure transformations and the README template it renders
```

## Where things go

| You need to…                     | Put it in                                                                   |
| -------------------------------- | --------------------------------------------------------------------------- |
| Compute, parse or validate       | `src/domain/` (plain TypeScript, unit-tested)                               |
| Format, copy, share, persist     | `src/lib/` (reuse it; add a file per topic, no barrel)                      |
| Add a control or visual block    | `src/components/ui/`, only if a second place needs it                       |
| Wire state and events for a page | A Client Component next to its page's components                            |
| Add a page                       | `src/app/(<lang>)/<route>/page.tsx` + `buildMetadata` + `src/seo/routes.ts` |
| Change name, URLs, locale, flags | `src/config/site.ts`                                                        |
| Change colors or fonts           | `src/styles/theme.css`, `src/app/fonts.ts`                                  |

## Configuration and identity

- `siteConfig` in `src/config/site.ts` feeds metadata, footer, sitemap, robots, manifest, icons, social image and
  JSON-LD. Never repeat a name, URL or color elsewhere: import it.
- `init:tool` rewrites `name`, `shortName`, `slug`, `description`, `url`, `locale`, `country`, `repositoryUrl`,
  `seo.title`, `seo.description` and `theme.primaryColor`. Keep them as string literals directly on the object, or the
  script cannot find them (its tests read the real file and will say so).
- `theme.primaryColor` mirrors `--primary` in `theme.css` for places that cannot read CSS; a test fails if they drift.
- Indexing needs `seo.indexing: true` **and** a Vercel production build (`src/seo/indexing.ts`). Previews never index.
- `features.themeToggle` and `features.share` hide the theme switch and the share actions.

## Adding a tool

1. Write the logic in `src/domain/<tool>.ts` with tests: inputs in, a typed result out, errors as values
   (`{ ok: false, error }`) rather than exceptions for expected cases.
2. Build the page with `ToolLayout`: the form in `tool`, the output in `results` (`ResultCard`), copy in `info`, questions
   in `faq` (`FaqList`, which also emits its `FAQPage`).
3. Keep the interactive part as small as possible: one Client Component that owns the state, rendered by a Server
   Component page that passes static copy as props.
4. Shareable state goes in the URL with `enumParam` / `numberParam`, `parseParams` and `serializeParams` from
   `@/lib/url-params`; read it after mount (no `Suspense` needed) and write it with `history.replaceState`.
5. Export `metadata` with `buildMetadata`, add `WebApplication` JSON-LD with `webApplicationNode` and register the route.
6. Add a component test for the main flow and run `pnpm test:coverage`: CI fails below the thresholds.

## Rules

- **Server Components by default.** `"use client"` only where there is state, effects or browser APIs, and as deep in
  the tree as possible.
- **Pure domain.** `src/domain` and `src/lib` never import React or Next.js (ESLint enforces it). They are the easiest
  code to test; keep them that way.
- **No unnecessary dependencies.** The platform, `Intl` and the existing utilities cover most needs. No state libraries,
  data-fetching clients, chart libraries or theme packages; a new dependency needs a reason that would survive review.
- **Content readable without JavaScript.** Headings, default results, explanations and FAQs are in the static HTML.
- **Structured data matches what is visible.** Do not describe content the page does not show.
- **Nothing sensitive** in URLs or `localStorage`.
- **Accessibility is part of done:** labels on every field, visible focus, keyboard paths, 44 px targets on mobile and
  contrast checked in both themes.
- **Language:** code, comments, commits and docs in English; user-facing copy in `src/i18n/` (English at `/`, Spanish
  at `/es`), never inline in components.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `ci:`, `chore:`).

## Before pushing

```bash
pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build
```
