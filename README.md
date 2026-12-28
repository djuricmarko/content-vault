<div align="center">

<img src="public/icon.svg" alt="" width="72" height="72">

# Content Vault

**Notes, drafts and checklists, filed where you'll find them**

An open source, self-hostable writing app with a rich-text editor, categories and full-text search.

[![License: MIT](https://img.shields.io/badge/license-MIT-17181b)](LICENSE)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-17181b?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19-17181b?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-17181b?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-17181b)](#contributing)

[Live app](https://content-vault-woad.vercel.app) · [Getting started](#getting-started) · [Report a bug](https://github.com/djuricmarko/content-vault/issues/new?labels=bug) · [Request a feature](https://github.com/djuricmarko/content-vault/issues/new?labels=enhancement)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dashboard-dark.png">
  <img src="docs/screenshots/dashboard-light.png" alt="The entry list, with categories in the sidebar">
</picture>

## Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Scripts](#scripts)
- [Architecture](#architecture)
- [Security](#security)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Rich-text editor:** headings, lists, checklists, quotes, code blocks, links, alignment and images, with a toolbar that appears when you select text
- **Categories:** each with its own icon; move an entry to another category from the entry itself
- **Full-text search:** a command palette that searches titles and body text, and runs quick actions
- **List and grid views:** sorted by last edited, created or title
- **Unsaved-changes guard:** the header shows save status, and you're warned before leaving
- **Light, dark and system themes:** applied before first paint, so the page doesn't flash
- **Passwordless sign-in:** email magic link or Google
- **Export:** every entry as Markdown with front matter, plus a JSON backup, in one ZIP
- **Works on phones:** drawer navigation and a compact editor toolbar

### Keyboard shortcuts

| Shortcut | Action |
|---|---|
| <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>K</kbd> | Search and commands |
| <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>S</kbd> | Save the entry |
| <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>\\</kbd> | Show or hide the sidebar |

## Screenshots

| Entry | Search |
|---|---|
| ![An entry with a cover image](docs/screenshots/entry-light.png) | ![The command palette searching entries](docs/screenshots/command-palette.png) |

<details>
<summary><strong>More screenshots</strong></summary>

| Grid view | Selection toolbar |
|---|---|
| ![Entries as a grid of cards](docs/screenshots/dashboard-grid.png) | ![Formatting toolbar above selected text](docs/screenshots/editor.png) |

| Dark theme | Sign in |
|---|---|
| ![An entry in the dark theme](docs/screenshots/entry-dark.png) | ![Sign-in page](docs/screenshots/login.png) |

| List on mobile | Navigation on mobile | Entry on mobile |
|---|---|---|
| ![Entry list on a phone](docs/screenshots/mobile-list.png) | ![Navigation drawer on a phone](docs/screenshots/mobile-nav.png) | ![An entry on a phone](docs/screenshots/mobile-entry.png) |

</details>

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
- A [Supabase](https://supabase.com) project, for Postgres, auth and image storage

### 1. Install

```bash
git clone https://github.com/djuricmarko/content-vault.git
cd content-vault
npm install
cp .env.example .env
```

### 2. Configure the environment

Fill in `.env`:

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | Postgres connection string used by the app. The Supabase pooler on port 6543 works. |
| `DATABASE_URL_MIGRATION` | Yes | Connection string for Drizzle Kit, on port 5432. |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Your Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | The project's publishable (anon) key. |
| `NEXT_PUBLIC_SITE_URL` | Yes | The app's public URL, for metadata, the sitemap and auth redirects. |
| `SUPABASE_SERVICE_ROLE_KEY` | No | Local scripts only (demo data and screenshots). The app never reads it, so don't set it in production. |

### 3. Create the database schema

```bash
npm run db:migrate
```

This also enables Row Level Security on every table, so nothing can be read or written through Supabase's public Data API. The app needs no policies because it connects to Postgres directly from the server.

### 4. Set up auth and storage

1. **Redirect URLs:** in the Supabase auth settings, add `http://localhost:3000/auth/callback` and the same path on your production URL.
2. **Google sign-in** *(optional)*: enable the Google provider with your OAuth client. Its authorized redirect URI is `https://<project-ref>.supabase.co/auth/v1/callback`.
3. **Image storage:** create a **public** bucket named `entry-images`, then run:

```sql
create policy "Public read access" on storage.objects
  for select to public
  using (bucket_id = 'entry-images');

create policy "Users can upload images to own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'entry-images' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete own images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'entry-images' and (storage.foldername(name))[1] = auth.uid()::text);
```

### 5. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

<details>
<summary><strong>Optional: add demo data</strong></summary>

```bash
npm run db:seed:demo
```

This creates `demo@contentvault.local` with five categories and a dozen entries. It needs `SUPABASE_SERVICE_ROLE_KEY`. Each run replaces that account's data.

</details>

## Deployment

Content Vault is a standard Next.js app. The live version runs on [Vercel](https://vercel.com), and any host that runs Node.js and `next start` should work.

1. Set the required environment variables, with `NEXT_PUBLIC_SITE_URL` as your production URL. `NEXT_PUBLIC_*` values are read at build time.
2. Add `https://<your-domain>/auth/callback` to the Supabase redirect URLs.
3. Run `npm run db:migrate` against the production database before deploying schema changes.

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

<details>
<summary><strong>Regenerating the screenshots</strong></summary>

```bash
npx playwright install chromium               # once
npm run build && npm run start                # terminal 1
npm run db:seed:demo && npm run screenshots   # terminal 2
```

The script signs in as the demo user without sending an email and saves to `docs/screenshots/`. Use a production build, because the dev server adds its own badge to the page. Set `SCREENSHOT_BASE_URL` if the app isn't on port 3000, or `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use another Chromium-based browser.

</details>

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

- **Ownership checks:** queries and mutations are scoped to the signed-in user, and a category ID from the client is verified before an entry is filed under it.
- **Row Level Security:** enabled on every table by the migrations, which blocks access through the Supabase Data API.
- **Sanitized content:** entry HTML goes through DOMPurify on every write.
- **Validated uploads:** images are checked by their leading bytes, limited to 5 MB and stored under the uploader's own folder. The bucket is public, so anyone with an image's URL can view it.
- **Safe redirects:** the auth callback only follows same-origin paths.

Found a vulnerability? Please don't post the details publicly. [Open an issue](https://github.com/djuricmarko/content-vault/issues/new) asking for a private contact.

## Roadmap

- [ ] Sharing and collaboration
- [ ] Tags and pinned entries
- [ ] Version history
- [ ] Offline drafts

See the [open issues](https://github.com/djuricmarko/content-vault/issues) for proposed features and known bugs.

## Contributing

Contributions are welcome. For anything larger than a small fix, please [open an issue](https://github.com/djuricmarko/content-vault/issues) first so we can agree on the approach.

1. Fork the repository and create a branch: `git checkout -b feat/my-change`
2. Make your change. If it touches the schema, run `npm run db:generate` and commit the migration.
3. Check it with `npm run lint` and `npm run build`. There is no automated test suite yet, so describe how you tested it.
4. Commit using [Conventional Commits](https://www.conventionalcommits.org), such as `feat(editor): add tables`
5. Open a pull request, with screenshots for UI changes

## License

[MIT](LICENSE) © Marko Djuric
