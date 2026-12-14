# v2 Redesign — Task Tracker

Plan: audit + Notion/Linear-style redesign + missing features + README with screenshots.
Branch: `feat/v2-redesign` (from `feature/redesign`, merged `origin/feature/seo`).

## Phase 0 — Branch & tracking
- [x] Create `feat/v2-redesign` from `feature/redesign`
- [x] Merge `origin/feature/seo` (resolved 4 conflicts)
- [x] Baseline: build passes, lint 5 warnings

## Phase 1 — Data layer & security foundations
- [x] `src/lib/data/*` server-only reads with `cache()`; `getViewer()`
- [x] Remove read "actions" from `src/actions/`
- [x] `cache()` getAuthenticatedUser; drizzle client on globalThis
- [x] Schema: indexes, unique (user_id,name), $onUpdate, FK cascade, drop collaborators, excerpt, FTS index
- [x] Migration generated & reviewed

## Phase 2 — Bug fixes
- [x] Security 1,2,4,5,6
- [x] B1–B16 (see plan)
- [x] error.tsx / global-error / auth error page

## Phase 3 — Design system
- [x] Tokens (light-dark, type/space/radius/motion), focus ring, reduced motion
- [x] No-flash theme script; instant theme apply
- [x] Primitives: Button, IconButton, Field, Input, Kbd, Avatar, EmptyState, Skeleton, static icon map

## Phase 4 — Redesign surfaces
- [x] App shell + sidebar + breadcrumbs top bar
- [x] Mobile drawer
- [x] Command palette (⌘K)
- [x] Entry list (list/grid, sort, empty state)
- [x] Entry page / editor (bubble menu, ⌘S, unsaved guard)
- [x] Dialogs, auth, onboarding, 404/error

## Phase 5 — Features
- [x] deleteEntry, updateCategory, move entry (folded into updateEntry's categoryId)
- [x] Full-text search
- [x] Export ZIP

## Phase 6 — Screenshots
- [x] seed-demo script, screenshots script, PNGs in docs/screenshots

## Phase 7 — Docs
- [x] README rewrite, AGENTS.md update

## Review

**Status:** all phases are complete. `npm run lint` reports 0 warnings and `npm run build` passes. Migration `0003_v2_redesign` is applied to the hosted database.

**Verified end-to-end** against a production build as the demo user, using a throwaway Playwright script:
- create an entry, edit it, save with ⌘S, reload, and confirm the change persisted
- selecting text does not mark the entry as dirty
- the search API finds the new entry's body text
- export returns a valid ZIP
- deleting an entry, an invalid id and an unknown category all render the not-found UI (HTTP 200 + `noindex`, because of streaming)
- deleting the category of the open entry redirects to /dashboard
- no console or page errors

**Bugs found while capturing screenshots, all fixed:**
- Geist was never applied: `--font-sans` sat on `:root` while the font variables were on `<body>`, so everything rendered in a serif fallback.
- The TrailingNode extension made every entry ending in a list or image read as "Unsaved changes" after one click.
- The bubble menu rendered underneath the sticky toolbar.
- A leading image showed a selection outline on load.
- On touch devices, the category "…" button overlapped the entry count.
- Mobile breadcrumbs showed orphan "›" separators.
- Grid card excerpts leaked a sixth line past the clamp.
- Excerpts had stray spaces before punctuation after inline tags.
- An entry page stayed open after its category was deleted.
- The auth callback accepted `/\host` as a `next` path, an open redirect.

**Deviations from the plan:**
- The `@headerAction` slot was replaced by a per-page `PageHeader`.
- Move-entry is handled by `updateEntry`.
- Delete uses a confirm dialog and a toast, with no undo.
- RLS deny-all already existed and is documented rather than changed.

**Follow-ups, not done:**
- Lighthouse accessibility audit.
- react-doctor pass.
- An undo for delete.
- Excerpts of the two pre-existing entries came from the SQL backfill and regenerate on their next save.
