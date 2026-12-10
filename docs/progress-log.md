# Progress log (branch `dev`, called `website-v2` until 2026-12-08)

## Summary (read this first)

- **Working branch:** `dev` (was `website-v2`). New work goes to `dev` through pull requests; only Eldin
  promotes `dev` to `main`, which deploys. Pushing this branch triggers no GitHub Actions (they run on `main`, tags and pull
  requests only).
- **Try it locally:**
  - `cd cloud && npm run dev:local` starts the site on http://localhost:8788.
  - `cd web && npx vite build --watch` rebuilds the React pages as they change.
  - `cd cloud && npm run dev:seed` adds sample community filters.
  - Pages: `/filters`, `/f/<id>`, `/charts`, `/about`, `/design-system` (React), `/editor` (older editor).
  - `.dev.vars` needs `PUBLIC_ORIGIN=http://localhost:8788`.
- **Spec:** [docs/POE2 Filters Product Spec.md](<POE2 Filters Product Spec.md>) (the owner's spec, 2026-12-07). Feature
  inventory against competitors: [docs/WEBSITE_V2.md](WEBSITE_V2.md).
- **Blockers for the owner:** [docs/competitor-research/blockers.md](competitor-research/blockers.md)
  (browser research needs your OK; REA install; sign-in providers for ratings).

## Audit of what existed at the start (2026-12-07)

| Area | State | Gap against the spec |
|---|---|---|
| Desktop app (Tauri) | Installs and auto-updates base filters; daily app-update check | No community filters, changes feed or local-edit upload yet (Phase 7) |
| Website (Worker) | Home, dashboard, tester-gated cloud sync in demo mode, downloads | No community, no filter pages, no admin panel |
| Filter engine `cloud/src/filter` | Parser (lossless), recipe (edits as a layer on a base), validator, item matcher, .filter import | Needs unit tests, a normalizer and fingerprints, a diff summary, a manifest schema |
| Editor `/editor` (this branch) | poe2filter.com-style tabs, S–F tiers, cosmetic, preview, selector, gallery | No sounds, compare mode, simple mode, raw view or version history |
| Source import | the base filter from GitHub, in parts through the queue, every 30 min | Only one hard-coded source; no admin panel |

## Decisions

- **Shared package:** `cloud/src/filter` (engine) and `cloud/src/shared` (manifest schema, fixed
  lists, slugs) are the one source of truth. The Worker and the website editor import them directly;
  the desktop app gets the same code as a bundle (`ui/vendor/poe2f-shared.js`), built by
  `cloud/scripts/build-editor.mjs`. Moving them into a separate npm workspace can come later; today
  it would only add build steps.
- **Untitled UI (owner's question):** not used. It's a React + Tailwind SaaS kit (paid for the full
  version); our site is plain TypeScript with a Path of Exile look. We take its good habits instead
  (spacing scale, focus states, designed empty, loading and error states) in our own small design
  system.
- **Existing GitHub workflows stay as they are** (they're required checks on `main`). New workflows
  are added with `workflow_dispatch` only, as the spec asks.
- **Sounds:** we can't ship the game's sound files. Previews play our own synthesized tones, one per
  alert number, labeled "approximate".
- **Sign-in for ratings:** Path of Exile sign-in (demo mode) is used until the owner registers
  Discord or GitHub OAuth apps (blocker 4).

## Tasks

| # | Task | Status |
|---|---|---|
| 0 | Progress log, research notes, spec in repo | done |
| 1 | Shared manifest schema, fixed lists, slugs; normalizer + fingerprints + diff summary | done (`cloud/src/shared`, `cloud/src/filter/fingerprint.ts`, `summary.ts`) |
| 2 | Unit tests for the filter engine with fixtures | done (`test/filter-engine.test.ts`, `test/manifest.test.ts`: 29 tests) |
| 3 | Save and publish pipeline (validation, duplicates, R2 layout, changes feed) | done (API: `/api/publish`, `/api/filters`, `/download/filter/<id>`, ratings, reports, charts, `/api/changes`; 7 integration tests) |
| 4 | Community: filter pages, browse/search, downloads, ratings, reports, charts | done: `/filters`, `/f/<id>`, `/charts` (React, stacked full width) |
| 5 | Admin panel: sources, import history, pause/re-run | to do |
| 5b | Design system: PoE2 theme tokens, Untitled UI free (React + Tailwind v4 + React Aria), `/design-system` page | done: open http://localhost:8788/design-system (component tests: next) |
| 6 | Previews: sounds, more backgrounds, compare mode, item search; shared component | to do |
| 7 | Builder: simple mode, raw view, version history, onboarding (3 questions) | to do |
| 8 | Wording: account sync "Coming soon", About page | done: new home page `/` (React) and `/about` |
| 9 | Local app: community filters, changes feed, local edit detection | to do |
| 10 | Dispatch-only workflows (website tests, preview deploy) | to do |

## Log

- **2026-12-07:** Merged `origin/main` (Dependabot updates) into `website-v2`. Wrote this log, put
  the spec in `docs/`, and wrote the competitor notes from the screenshots and public page text.
  Browser automation was blocked, so it's logged as a blocker.
- **2026-12-07:** Task 1: shared lists (classes, ascendancies, purposes, strictness), the manifest
  schema with field checks and generated slugs, the normalizer and fingerprints (comments, spacing
  and line order inside a rule don't count; rule order does), and plain-language diff summaries
  (from a recipe or from two texts). Task 2: 29 unit tests on a base-format fixture plus broken
  examples. Run them with `cd cloud && npx vitest run`.
- **2026-12-07:** The owner pushed the spec as `docs/POE2 Filters Product Spec.md` (now the one copy).
  The spec now asks for Untitled UI's free React components with PoE2 theme tokens, a clean product
  look (Inter for UI text, Cinzel for headings only, no heavy glows), and a `/design-system` page.
  **Decision:** follow the spec. This replaces my earlier "Untitled UI isn't a good fit" note and the
  all-small-caps, glowing look of the first editor. The editor and site pages move to React once the
  design system exists; the filter engine (`cloud/src/filter`, `cloud/src/shared`) stays and is
  shared by both.
- **2026-12-07:** Task 3, the publish pipeline (`cloud/src/community/`, migration `0008_community.sql`):
  - Required fields → syntax check with line numbers → limits (1.5 MB, 4000 rules, no custom sound
    files yet).
  - Fingerprint → refuse a copy of the the base filter base, exact duplicates (with a link) and
    "unchanged since x.y.z"; warn about near-duplicates (at most 2 differing rules) until confirmed.
  - Plain-language diff summary → R2 files (`filters/{id}/versions/{v}/…`, `latest.json`) → D1 →
    hourly changes feed.
  - Re-basing: a new version of the rules queues one "rebase" job per filter. Filters whose changes no
    longer fit are flagged with the reason ("attention").
  - Charts are rebuilt every 30 min (one vote can't top a chart; ratings count from 3 votes).
    Downloads count once per person per day.
  - The earlier `shared_filters` gallery table is folded into `filters` (skins are `kind = 'skin'`).
  - **Known gap:** the current editor's Gallery and Publish buttons still call the old gallery API.
    They're rebuilt on the new API in the React pages (task 5b/4).
  - Tests: `npx vitest run` (150 pass). Local database migrated; http://localhost:8788 restarted.
- **2026-12-07:** Task 5b, the design system:
  - **`web/`** is a new front end (Vite 8, React 19, TypeScript, Tailwind v4, React Aria). It builds
    into `cloud/public/app/`, and the Worker serves it for React routes (today `/design-system`).
  - **Untitled UI (free, MIT):** all free base, application and marketing components were added with
    their CLI (`npx untitledui@latest add --all --type … -y`). No PRO components were added.
    - The CLI mis-detected the project as Next.js and added a PostCSS config. Removed: we use
      Tailwind's Vite plugin.
    - Two vendor fixes: removed their unused `rtl-demo.tsx`; table row props needed
      `onBlur`/`onFocus` omitted for the current React Aria types.
  - **Tokens:** `web/src/styles/poe2-theme.css` is the one token file: warm neutral and bronze
    scales override Untitled's, plus status, rarity, beam and map-icon colors, fonts (Inter UI,
    Cinzel headings, Alegreya SC labels; all OFL, self-hosted) and a reduced-motion rule.
  - **Custom components** (`web/src/components/poe2/`): ItemLabel, MinimapIcon, BeamEffect,
    SoundPicker/SoundPlayButton (synthesized approximate chimes), ColorPicker, LootPreview
    (6 drawn backgrounds incl. snow and busy fight, loading/empty states), TierEditor, RuleCard,
    FilterCard (+ skeleton), RatingStars, ReportButton, DiffView, TierListBoard,
    StrictnessSelector, ClassAscendancyPicker, GameStagePicker, UpdatePrompt.
  - **Shared engine additions:** `cloud/src/filter/look.ts` (label drawing maths, used by the old
    editor too) and `sound.ts`.
  - **Dependencies added (web/):** react, react-dom, react-aria-components, react-aria,
    tailwindcss, @tailwindcss/vite, tailwind-merge, tailwindcss-animate,
    tailwindcss-react-aria-components, @tailwindcss/typography, @untitledui/icons,
    @untitledui/file-icons, motion, recharts, embla-carousel-react, react-hook-form, input-otp,
    @internationalized/date, vite, @vitejs/plugin-react, typescript. Several are pulled in by
    Untitled components we may not use; pruning is a later clean-up.
  - **Local:** http://localhost:8788 runs `wrangler dev`, plus `vite build --watch` in `web/`, so
    React changes appear there on refresh.
- **2026-12-07:** Community pages in React (`web/src/pages/`), all stacked full width (owner's rule):
  - **`/filters`:** search; class, ascendancy, purpose, strictness and sort; filters or skins;
    paging; loading skeletons, empty and error states.
  - **`/f/<id>`:** live preview with the shared matcher (sample drops at a chosen area level, 6
    backgrounds, click for sound), what it changes, version history, rating (sign-in), report,
    download, "Fork and customize".
  - **`/charts`:** top 10, trending, per class and purpose.
  - **`/about`:** public, with the spec's "Account sync is coming" note.
- **Local dev fixes:**
  - `wrangler dev` rewrote requests to look like they came from the production domain (custom-domain
    routes), so every browser write on localhost failed its origin check. Fixed with
    `--local-upstream localhost:8788` (`npm run dev:local`).
  - The dev build now watches all of `src/`.
  - Vite keeps its output folder while watching, so wrangler keeps serving new files.
- **Dev seeding:** `cloud/scripts/dev-seed.mjs` signs in practice accounts and publishes 3 sample
  filters through the real publish API (localhost only). It also showed the pipeline refusing a
  sample that only changed a tier missing at that strictness ("same as the base's").
- **2026-12-07:** The owner's new logo (from `Downloads\poe2filters.png`) is now used everywhere:
  - **Preparing the image:** the picture had a checkerboard painted in instead of real transparency.
    It was cut out with a one-off script (flood fill of the gray/white squares from the edges; not in
    the repo).
  - **Two versions:** the full logo for headers and installers; the shield emblem alone for favicons
    and app icons, where text can't be read.
  - **Website:** `favicon.ico` (16-64), `favicon-32.png`, `favicon-48/96/192.png` (Google wants a multiple of 48px), `apple-touch-icon.png`, `img/logo.png`,
    `img/logo-emblem.png`, `img/icon-512.png`. Every page has the favicon and header mark. The old
    crest SVG is removed.
  - **Desktop app:** icons regenerated with `tauri icon` (only the desktop sizes kept), the header
    image is `ui/logo.png`, and the bundle description now says PoE2 Filters.
  - **Installers:** the NSIS installer gets the emblem icon, a sidebar with the full logo and a header
    with the emblem; the MSI gets a banner and dialog image (`src-tauri/windows/*.bmp`). All keys
    were checked against Tauri's config schema.
  - **Pillow** (Python imaging) was installed for the user only, to make the images; it isn't a
    project dependency.
- **2026-12-07:** New home page at `/` (React), replacing the old static one (the owner asked to
  stop showing the old site):
  - **Sections:** hero with two actions, a live loot preview, features, top filters, desktop app
    downloads, and the "Account sync is coming" note. No big logo in the middle (owner's request).
  - **Fallbacks:** if the React build is missing (tests, CI), the Worker serves the old static page.
    The app shell has a `<noscript>` block with the notice, the base filter credit, downloads and the
    tester form.
- **2026-12-07:** The old editor talks to the new community API:
  - Gallery lists `/api/filters`; Use, Follow and the update check work.
  - `/editor#fork=<id>` opens a copy of a community filter ("Fork and customize").
  - "Publish" goes to `/publish`, which is still to do (next).
- **2026-12-07:** **Owner direction:** poe2filter.com's editor and preview are the baseline; the owner
  will refine from there. A read-only study of its preview is in
  `docs/competitor-research/poe2filter-tech.md`.
  - **Rebuilt in our own code, in both previews** (filter pages and the editor's Preview tab):
    - slanted piles of 6, beams on a layer behind the labels with puff-in and puff-out phases;
    - hovering focuses one item (the other beams puff out, the other labels step back);
    - a glow in the label's own color;
    - hover cards: item, rarity and class, "Shown by <section>, <tier>", beam, icon and sound;
    - Hold Alt shows hidden items; optional alert sounds on hover; Ctrl+click opens the rule (the
      editor jumps to it in Filter Output).
  - **The editor's Preview tab now follows their layout:**
    - left: Item Library (paste, Design item dialog, Clear), Random Loot (area level or Any, size,
      identified, Generate), Drop Tiers (currency, uniques, gold), Leveling examples (for the
      chosen class), Custom rules;
    - right: the scene, the options row and the background thumbnails.
  - **Kept as their baseline on purpose:** the preview's sidebar sits beside the scene. This differs
    from the standing "stack everything" rule; the owner can ask to stack it.
  - **No game art:** grounds are drawn (`cloud/src/filter/ground.ts`, shared with the website).
    Players can use their own screenshot, and `cloud/public/img/grounds/` takes owner-approved
    images.
- **2026-12-07:** Wording pass across the whole site (owner's request): PoE2 Filters speaks in the
  owner's own voice ("I"), never "we".
  - **Shared text** (`web/src/lib/copy.ts`): "Account sync is coming" (core features first, then work
    with Grinding Gear Games on free account sync) and "One developer, no price tag" (why some things
    take longer and why costs stay low: no player should ever pay). Used on the home and About pages.
  - **Privacy policy rewritten:** first person, and it now covers published filters (public, with the
    author's name), ratings, reports, hashed download counting (deleted after 8 days), and
    browser-only drafts and screenshots.
  - **Terms rewritten:** published filters, content rules, removal; account sync "coming later".
  - **Contact:** first person.
  - **Server messages fixed:** the "waiting for approval" sign-in text and the filter-limit message.
- **Footer:** one clean footer on every page (React and static): links (About, Privacy, Terms,
  Contact, GitHub), "Base filters by the base filter. Built with open-source software. Credits", and the
  required notice once.
- **About:** a Credits section lists every public work used, with licenses checked from the packages:
  base MIT, Untitled UI MIT, React MIT, React Aria Apache-2.0, Tailwind MIT, Vite MIT,
  Tauri MIT/Apache-2.0, fonts SIL OFL.

## 2026-12-07 — editor: version history, first-visit setup
- Version history (Changelog tab): a restorable copy is saved in the browser whenever the filter is downloaded, saved to a file or published, plus a "Save this version now" button. Up to 30 per filter; Restore saves the current one first.
- First visit to the editor: three questions (where you are in the game, class, look), then the Preview opens. Shown once; skipped for forks and saved filters.
- "Undo all changes" now also clears mod lists and font size changes.
- Presets use the shared class/weapon list.
- Changelog "What moved": new `GET /api/editor/moved?level&style` compares the newest stored rule updates of that filter with the one before (from R2, result cached next to the file, so it goes away with release pruning). The editor lists the moves per item group and marks items the player placed themselves. Test: `cloud/test/moved.test.ts`.

## 2026-12-07 — admin panel
- `/admin` (React) and `/api/admin/*`: only testers named in the `ADMIN_TESTERS` var (set to `eldin` in wrangler.jsonc), with their tester pass; changes must come from this site (Origin check).
- `/beta` now works with the gate off too (`/beta?next=/admin` sends you back to the admin page).
- Sources: list, pause/resume (a paused the base filter source skips the release check), "Check now", import history, add/delete URL sources (https only, 5 MB cap, must look like a filter, polite user-agent, own interval 1-24 h, run from the 30-minute cron, a few per run). Stored in R2 under `sources/{id}/`.
- the rules change are logged in `source_imports` when they become current; history older than 90 days is pruned daily.
- Reports queue: dismiss, or take the filter down (closes every open report on it).
- Numbers: community filters, needing attention, versions, downloads today, ratings, open reports, accounts.
- Tests: `cloud/test/admin.test.ts` (158 pass).
- Not built yet: using URL sources as editor bases (they are stored and tracked only).
- `.github/workflows/website.yml`: run-by-hand only (workflow_dispatch). Web typecheck + tests, Worker/editor typecheck, full build, Worker tests, and the built `cloud/public` kept as a download for 14 days. No deploy, no secrets. Note: GitHub only shows "Run workflow" once the file is on the default branch (main), so it becomes usable after website-v2 is merged.

## 2026-12-07 — master plan v3: preview overhaul, sign-in parked, living docs
- Owner's plan saved as docs/MASTER-PLAN.md; living docs added (STATUS, HANDOFF, ROADMAP, DECISIONS, DEPENDENCIES, CHANGELOG, FUTURE-GGG). From now on those are the source of truth; this log stays as history.

## 2026-12-10 — Adaptive Filtering (Beta V6)
- LootSync / Match my character extended and renamed to Adaptive Filtering: engine crate `src-tauri/adaptive/` (log, per-character state, one decision for Level Awareness and Class Awareness, filter layer), data pack `data/adaptive/`, app glue and screens, website pages /adaptive, /report, /changelog and feed.
- Nothing is written until the player confirms "How Adaptive Filtering works"; later changes are previewed. Reload Alert: corner alert, sound, tray dot, notification. The app never sends input to the game.
- One changelog with CI check and release script; data packs signed and checked like app updates.
- Licenses: Apache 2.0 (code), proprietary (engine, data), CC BY 4.0 (filters). Earlier versions stay MIT.
- Docs: [ADAPTIVE-FILTERING.md](ADAPTIVE-FILTERING.md), [adaptive-filtering/](adaptive-filtering/) 00 to 13.
