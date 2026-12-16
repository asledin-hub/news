# Newsroom

A calm, modern newsroom dashboard that pulls politics, economics, documentaries, analysis and
general stories from the RSS feeds you trust — then keeps only what matters in a personal reading
list.

Built as a fullstack Next.js application with a real SQLite database, credential authentication,
server actions and live RSS ingestion. No mock API layer.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-libSQL-003B57?logo=sqlite&logoColor=white)

## Features

- **Hover-expanding icon rail** — a dark sidebar that widens smoothly to reveal labels, with a live
  saved-stories counter.
- **Top bar** with the current page title, live date/time, theme switch, search and profile menu.
- **Five classified desks** — Politics, Economics, Documentary, Politics Analyst and Other. Every
  source belongs to exactly one desk.
- **Story cards** with headline, three-line excerpt ending in an ellipsis, source identity, relative
  publish time, reading-time estimate and a one-click save button.
- **Detail modal** through Next.js intercepting routes, with a full-page fallback for direct links.
- **Selected news** reading list backed by the database.
- **Reports** built with CSS/SVG — publishing rhythm, desk mix, source load, saved rate and library
  health. No chart library required.
- **Settings** for adding, pausing, refreshing, editing and deleting RSS sources, plus profile and
  password management.
- **Real RSS/Atom ingestion** with `fast-xml-parser`, concurrency limiting, timeout handling,
  HTML-to-text cleanup, SHA-1 deduplication and per-source error reporting.
- **Search, category filters, sort order and pagination** on the news feed.
- **Light/dark themes**, responsive layouts, keyboard-friendly focus states and reduced-motion
  support.
- **Seeded demo workspace** so the dashboard is useful on first launch.

## Demo account

```
email:    demo@newsdesk.app
password: demo1234
```

The login screen also has an **Open demo** shortcut.

## Tech stack

| Layer      | Choice                                                |
| ---------- | ----------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack, server actions)    |
| Language   | TypeScript 5                                          |
| UI         | Tailwind CSS v4, Lucide icons, Newsreader + Inter     |
| Database   | SQLite via libSQL (`@libsql/client`) + Drizzle ORM    |
| Auth       | Auth.js v5 Credentials provider, JWT sessions, scrypt |
| Validation | Zod 4                                                 |
| RSS        | `fast-xml-parser` (RSS 2.0, Atom, RDF)                |

## Getting started

Requirements: Node.js 20.12+ (Node 22+ recommended) and pnpm 10+.

```bash
# 1. Install dependencies
corepack pnpm install

# 2. Create your environment file
cp .env.example .env
# then set AUTH_SECRET to any long random string

# 3. Create the SQLite schema and seed demo data
pnpm db:setup

# 4. Start the app
pnpm dev
```

Open <http://localhost:3000> and sign in with the demo account above, or create your own.

### Environment variables

| Variable         | Required | Notes                                              |
| ---------------- | -------- | -------------------------------------------------- |
| `AUTH_SECRET`    | yes      | Random secret used to sign Auth.js sessions.       |
| `AUTH_TRUST_HOST`| no       | Set to `true` when running behind a proxy/tunnel.  |
| `DATABASE_URL`   | no       | Defaults to `file:./data/newsroom.db`.             |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## Scripts

| Script            | What it does                              |
| ----------------- | ----------------------------------------- |
| `pnpm dev`        | Start the development server.             |
| `pnpm build`      | Production build.                         |
| `pnpm start`      | Serve the production build.               |
| `pnpm typecheck`  | Run TypeScript with no emit.              |
| `pnpm db:push`    | Apply the Drizzle schema to SQLite.       |
| `pnpm db:seed`    | Insert the demo account and stories.      |
| `pnpm db:setup`   | `db:push` followed by `db:seed`.          |

> `drizzle-kit push` asks for confirmation interactively. In CI or a non-TTY shell run
> `pnpm exec drizzle-kit push --force`.

## How ingestion works

1. A source is an RSS/Atom URL attached to one desk.
2. **Refresh feeds** fetches enabled sources with a 20-second timeout and four concurrent workers.
3. Each item is cleaned into a plain-text summary and body preview; the original link is kept.
4. A SHA-1 hash of the normalized link deduplicates items across refreshes.
5. Inserts are capped at 60 items per feed and use `ON CONFLICT DO NOTHING`.
6. Each source records `lastSyncedAt` and a readable `lastError` shown in Settings.

The app never republishes full copyrighted articles: it stores a preview plus a link to the
publisher. Seeded stories are illustrative demo content that link to their publisher's section
page; refresh the feeds to pull live items.

## Project structure

```
src/
├── actions/            # Server actions (auth, articles, sources, profile)
├── app/
│   ├── (app)/          # Authenticated shell + @modal intercepting route
│   ├── (auth)/         # Login / register
│   ├── api/auth/       # Auth.js handlers
│   ├── globals.css     # Theme tokens, utilities, motion
│   └── layout.tsx      # Fonts, metadata, theme bootstrap
├── components/
│   ├── auth/           # Auth panel
│   ├── dashboard/      # Category sections, sync button
│   ├── layout/         # Sidebar, top bar, navigation, menus
│   ├── news/           # Cards, modal, save button, time labels
│   ├── settings/       # Profile form, source manager
│   └── ui/             # Button, field, badge, avatar, toast, empty state
├── lib/
│   ├── auth/           # Password hashing and route guards
│   ├── db/             # Drizzle schema, client, queries
│   ├── categories.ts   # Desk definitions and palette tokens
│   ├── rss.ts          # Feed fetching and parsing
│   ├── sync.ts         # Ingestion orchestration
│   └── validation.ts   # Zod schemas
└── auth.ts             # Auth.js configuration

scripts/seed.ts         # Demo account, sources and stories
```

## Notes on the design

The palette follows a soft blue editorial canvas (`#EEF2F9`), white surfaces and an indigo brand
accent, sampled from the supplied visual reference. Headlines use Newsreader for a print-like feel,
while interface text uses Inter. Cards stay quiet by default and gain a gentle lift, tinted top rule
and stronger border on hover.

Dark mode is a token swap, so both themes share the same components.
