# SQL JOIN Visualizer

Understand SQL JOINs by seeing how rows connect.

**Live site: https://joins.ediloaz.com**

[![CI](https://github.com/ediloaz/sql-join-visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/ediloaz/sql-join-visualizer/actions/workflows/ci.yml)

## Features

- Statically generated: every page is prerendered and readable without JavaScript.
- Light and dark themes that follow the system and remember the choice.
- Accessible: keyboard navigation, visible focus, labelled fields and layouts from 320 px.
- Technical SEO: canonical URLs, Open Graph image, sitemap, robots and structured data.

## Getting started

Requires Node.js 24 (see `.nvmrc`) and pnpm 10 (`corepack enable` installs the pinned version).

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

## Configuration

- **Identity** (name, URLs, locale `en`, SEO copy, footer links and feature flags): `src/config/site.ts`.
- **Look:** the brand color (`--primary: #0f766e`) in `src/styles/theme.css` and the fonts in `src/app/fonts.ts`.
- **Indexing:** search engines see the site only when `seo.indexing` is `true` in `src/config/site.ts` and the build is a
  Vercel production deploy. Previews and local builds stay out of search results.

## Scripts

| Command              | What it does                                        |
| -------------------- | --------------------------------------------------- |
| `pnpm dev`           | Start the development server                        |
| `pnpm build`         | Build for production (every route static)           |
| `pnpm start`         | Serve the production build                          |
| `pnpm lint`          | Run ESLint                                          |
| `pnpm format`        | Format every file with Prettier                     |
| `pnpm format:check`  | Check formatting without writing                    |
| `pnpm typecheck`     | Type-check without emitting                         |
| `pnpm test`          | Run the test suite once                             |
| `pnpm test:coverage` | Run the suite with coverage thresholds (as CI does) |

Conventions and where each piece goes: [DEVELOPMENT.md](DEVELOPMENT.md).

## Deploy

Import the repository in Vercel with the Next.js preset; no environment variables are needed. `main` deploys to
production and every pull request gets a preview.

## License

[MIT](LICENSE)

Built from [Ediloaz Toolkit Template](https://github.com/ediloaz/ediloaz-toolkit-template).
