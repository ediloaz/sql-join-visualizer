# SQL JOIN Visualizer

Understand SQL JOINs by seeing how rows connect.

**Live site: https://joins.ediloaz.com** · [Español](https://joins.ediloaz.com/es)

[![CI](https://github.com/ediloaz/sql-join-visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/ediloaz/sql-join-visualizer/actions/workflows/ci.yml)

![SQL JOIN Visualizer with Ana selected: her two orders and her two result rows share her color](docs/screenshots/desktop-light.webp)

Two small tables, `customers` and `orders`, joined `ON c.id = o.customer_id`. Pick INNER or LEFT JOIN and the result,
the generated SQL and the explanation update at once. Click any customer, order or result row to trace where it comes
from and why it is (or is not) in the result.

## What it shows

- **INNER JOIN vs LEFT JOIN** on the same data: 3 rows against 4, and why Luis, who has no orders, only appears in the
  LEFT JOIN with `order_id = NULL`.
- **Repeated rows:** Ana has two orders, so she appears twice. SQL returns one row per match.
- **NULL in a join condition:** order 104 has `customer_id = NULL`, and `NULL` never equals anything, so it matches no
  customer.
- **An experiment:** move order 102 to Luis and watch tables, connectors, result and metrics change.
- **The query itself**, generated from the JOIN type and highlighted, ready to copy.
- **Short answers** to the usual questions (duplicates, NULLs, INNER vs LEFT), each one written with the example on the
  page.

## Sharing

The whole scenario lives in the URL fragment: JOIN type, the owner of order 102 and the selection, e.g.
`https://joins.ediloaz.com/#join=left&o102=2&sel=c2`. Opening the link reproduces the same view, and an invalid or
partial fragment falls back to the default example. The page offers WhatsApp, Copy link and the system share sheet
(where the browser has one), with a question adapted to what is selected.

## Languages

English at `/` and Spanish at `/es`, both prerendered with their own `<html lang>`, metadata and `hreflang` links. The
language switch keeps the current scenario, and a link with `lang=es` in its fragment opens the Spanish page.

## Privacy

Everything runs in the browser. There is no backend, account, analytics or cookie; the only thing stored is the theme
choice, in `localStorage`. The shared links carry nothing but the example's state.

## Stack

Next.js (App Router, statically generated) · React · TypeScript · Tailwind CSS · Vitest and Testing Library · ESLint and
Prettier · GitHub Actions · Vercel. The join engine is plain TypeScript in `src/domain/join/`: no SQL engine, parser or
hard-coded results.

| Mobile, light                                                                 | Mobile, dark                                                                |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| ![The visualizer on a phone, light theme](docs/screenshots/mobile-light.webp) | ![The visualizer on a phone, dark theme](docs/screenshots/mobile-dark.webp) |

## Getting started

Requires Node.js 24 (see `.nvmrc`) and pnpm 10 (`corepack enable` installs the pinned version).

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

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

Vercel with the Next.js preset; no environment variables are needed. `main` deploys to production and every pull
request gets a preview. Search engines index the site only when `seo.indexing` is `true` in `src/config/site.ts` and
the build is a production deploy, so previews always stay out of search results.

## License

[MIT](LICENSE)

Built from [Ediloaz Toolkit Template](https://github.com/ediloaz/ediloaz-toolkit-template).
