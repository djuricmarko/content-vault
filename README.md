# Content Vault

**Your writing, organized.** A calm, keyboard-friendly place for notes, plans, recipes and anything else you write, organized into categories and searchable in an instant.

![All entries in light mode](docs/screenshots/dashboard-light.png)

<p align="center">
  <img src="docs/screenshots/entry-dark.png" alt="An entry with a cover image in dark mode" width="49%">
  <img src="docs/screenshots/command-palette.png" alt="The command palette searching entries" width="49%">
</p>

## Features

- **Rich-text editor**: headings, lists, checklists, quotes, code blocks, links, text alignment and images. A floating toolbar appears when you select text.
- **Document-first editing**: every entry opens ready to edit. <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>S</kbd> saves, the header shows save status, and a guard warns before you leave with unsaved changes.
- **Categories**: give each category one of 24 icons. Rename or delete it from the sidebar, and move an entry to another category from the entry itself.
- **Search everything**: <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> opens a command palette backed by Postgres full-text search over titles and body text. It also offers recent entries, categories and quick actions.
- **List and grid views**: sort by last edited, created or title. Your view choice is remembered.
- **Light, dark and system themes**: applied before first paint, so the page never flashes the wrong theme.
- **Passwordless sign-in**: email magic link or Google.
- **Export**: download every entry as Markdown with front matter, plus an `entries.json`, in a single ZIP.
- **Responsive**: drawer navigation on phones and a collapsible sidebar on desktop (<kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>\\</kbd>).
- **Accessible**: skip link, visible focus rings, labelled controls, real menus and dialogs, and support for reduced motion.

## Screenshots

| Grid view | Editing with the selection toolbar |
|---|---|
| ![Grid view](docs/screenshots/dashboard-grid.png) | ![Editor](docs/screenshots/editor.png) |

| Light | Dark |
|---|---|
| ![Entry in light mode](docs/screenshots/entry-light.png) | ![All entries in dark mode](docs/screenshots/dashboard-dark.png) |

**Sign in**

![Sign-in page](docs/screenshots/login.png)

**Mobile**

<p>
  <img src="docs/screenshots/mobile-list.png" alt="Entry list on mobile" width="32%">
  <img src="docs/screenshots/mobile-nav.png" alt="Navigation drawer on mobile" width="32%">
  <img src="docs/screenshots/mobile-entry.png" alt="Entry on mobile" width="32%">
</p>

## Tech stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Actions, Turbopack) |
| UI | React 19 with the React Compiler |
| Database | PostgreSQL through [Drizzle ORM](https://orm.drizzle.team) |
| Auth & storage | [Supabase](https://supabase.com) (magic link, Google OAuth, Storage) |
| Editor | [Tiptap 3](https://tiptap.dev) |
| Components | [Base UI](https://base-ui.com) headless primitives and [Lucide](https://lucide.dev) icons |
| Validation | Zod 4 |
| Styling | CSS Modules with native nesting, and OKLCH design tokens using `light-dark()` |
| Tooling | Oxlint, Playwright (screenshots), tsx |

## Getting started

### Prerequisites

- Node.js 20.9 or newer
- A [Supabase](https://supabase.com) project for the Postgres database, auth and storage

### 1. Install

```bash
git clone https://github.com/djuricmarko/content-vault.git
cd content-vault
npm install
```

### 2. Configure the environment

Copy `.env.example` to `.env` and fill it in:

| Variable | Description |
|---|---|
| `DATABASE_URL` | Postgres connection string used by the app. The Supabase pooler on port 6543 works well. |
| `DATABASE_URL_MIGRATION` | Direct connection string for Drizzle Kit, on port 5432. |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The project's publishable (anon) key. |
| `NEXT_PUBLIC_SITE_URL` | The app's public URL, used for metadata, the sitemap and auth redirects. |
| `SUPABASE_SERVICE_ROLE_KEY` | *Optional and local only.* Used by the demo seed and screenshot scripts. The app never reads it. |

### 3. Set up Supabase

1. **Auth → URL configuration:** add `http://localhost:3000/auth/callback`, plus your production URL, to the redirect URLs.
2. **Auth → Providers → Google** *(optional)*: enable Google with your OAuth client. Its authorized redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`.
3. **Storage:** create a **public** bucket named `entry-images`. Add policies that let authenticated users upload to and delete from their own folder only, for example `(storage.foldername(name))[1] = auth.uid()::text`.

### 4. Create the schema and run

```bash
npm run db:migrate   # apply migrations
npm run dev          # http://localhost:3000
```

### Demo data (optional)

```bash
npm run db:seed:demo
```

This creates `demo@contentvault.local` with five categories and a dozen realistic entries. It is idempotent: each run replaces that account's data.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (also type-checks) |
| `npm run start` | Serve the production build |
| `npm run lint` / `lint:fix` | Run Oxlint |
| `npm run db:generate` | Generate a migration from schema changes |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:push` | Push the schema directly (development only) |
| `npm run db:studio` | Browse the database in Drizzle Studio |
| `npm run db:seed:demo` | Seed the demo account |
| `npm run screenshots` | Regenerate the README screenshots |

### Regenerating screenshots

```bash
npm run build && npm run start                # terminal 1
npm run db:seed:demo && npm run screenshots   # terminal 2
```

The script signs in as the demo user without sending an email: it verifies an admin-generated token through `@supabase/ssr`. It then captures desktop (1440×900) and mobile (390×844) views at 2× in both themes and saves them to `docs/screenshots/`. It uses Playwright's Chromium, which you install with `npx playwright install chromium`. To use another Chromium-based browser, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its path.

## Architecture

```
src/
  actions/        Server Actions: mutations only
  app/            Routes: sign-in, auth callback, dashboard, export, search API
  components/     One folder per component (tsx + module.css + index.ts)
  lib/
    auth/         getAuthenticatedUser(), cached per request
    data/         Server-only reads: entries, categories, profile, search
    drizzle/      Schema, client and migrations
    supabase/     Browser, server and proxy clients
    content.ts    HTML sanitizing and image-path helpers (server-only)
    text.ts       Plain-text and excerpt helpers, shared with scripts
  proxy.ts        Middleware that refreshes the session
scripts/          Demo seed and screenshot tooling
```

- **Reads** live in `src/lib/data`. They are server-only, wrapped in React `cache()`, and always scoped to the signed-in user. Server Components call them directly.
- **Writes** are Server Actions. Each one authenticates, validates input with Zod, checks ownership, sanitizes HTML and revalidates the dashboard.
- **The editor** is client-only (`next/dynamic`). Unsaved changes are detected by comparing against the editor's own normalized output, so merely opening a document never counts as an edit.
- **UI preferences** (sidebar state, list or grid view) are stored in cookies, so the server renders the right layout on first paint.

### Data model

```
profiles    user_id (unique) · name · surname
categories  id · user_id · name (unique per user, case-insensitive) · icon
entries     id · user_id · category_id → categories (on delete cascade)
            · title · content (HTML) · excerpt · search (generated tsvector, GIN index)
```

Every table has `created_at` and `updated_at`. Deleting a category also deletes its entries and their uploaded images.

## Security

- **Ownership checks.** Every query and mutation is scoped to the authenticated user. A category ID sent by the client is verified before an entry is filed under it.
- **Defense in depth.** Row Level Security is enabled on every table with no public policies, so the Supabase Data API cannot read or write app data. The app reaches Postgres directly from the server.
- **Sanitized content.** Entry HTML is sanitized with DOMPurify on every write.
- **Validated uploads.** Images are checked by their magic bytes, limited to 5 MB, and stored under the uploader's own folder.
- **Safe redirects.** The auth callback only follows same-origin paths. In production it builds redirects from `NEXT_PUBLIC_SITE_URL` rather than from forwarded headers.

## Roadmap

- Sharing and collaboration
- Tags and pinned entries
- Version history
- Offline drafts

## License

Private. All rights reserved.
