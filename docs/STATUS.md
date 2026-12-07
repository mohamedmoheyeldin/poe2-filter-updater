# Status

Branch `website-v2` (never `main`). Updated 2026-12-07. Latest commit: see `git log -1`.
Plan: [MASTER-PLAN.md](MASTER-PLAN.md) (v3). Phase 0 done, Phase 1 (preview) in progress.

## Stack and layout

| Part | What | Where |
|---|---|---|
| Desktop app | Tauri 2 (Rust back end, plain HTML/JS front end). Downloads NeverSink's PoE2 filters into the game folder on Windows, Linux and macOS, with self-update. | `src-tauri/`, `ui/` |
| Worker (API + site) | One Cloudflare Worker: API, sign-in (parked), cron and queue jobs, and static assets. D1 for data, R2 for filter files, Queues for sync and release jobs. | `cloud/src`, `cloud/migrations`, `cloud/wrangler.jsonc` |
| Shared filter engine | Parse/serialize (lossless), recipes (changes on top of NeverSink), matcher, diff, fingerprint, summaries, label look, grounds, sounds. Used by the Worker, the editor and the React site. | `cloud/src/filter`, `cloud/src/shared` |
| Website pages | React 19 + Vite + Tailwind v4 + Untitled UI (free) + React Aria. Built into `cloud/public/app`. | `web/` |
| Editor | Vanilla TypeScript (esbuild bundle), laid out like poe2filter.com's editor. Its Preview tab shows the shared React scene in a frame (`/embed/preview`). | `cloud/src/editor`, `cloud/public/editor.*` |
| Static pages | Only the parked dashboard and the 404 fallback; contact, privacy and terms are React pages now. | `cloud/public/*.html` |

## What works

- **One theme:** React pages and the editor share header, fonts (Inter, Cinzel; Alegreya SC for labels), colours, buttons and footer. Same tab title on every page and the app window.
- **Filter header:** `cloud/src/filter/header.ts` brands every generated filter (name, version, author, co-author, links, NeverSink MIT notice). Editor › Settings › Filter details.
- **Class medallions:** `cloud/src/shared/class-emblems.ts`, editor presets, onboarding, React `ClassMedal`.

- **Preview (new, 2026-12-07):** one scene for the home page, filter pages, publish page and the editor.
  - Loot scattered over our own canvas ground (6 scenes, plus the player's own screenshot).
  - Labels pushed apart like in game, with game rarity colours when the filter doesn't set one.
  - Glowing beams rising from the drop points (temporary beams fade unless "Always show beams" is on).
  - Minimap with map icons, Hold Alt or a tickbox to show hidden items, hover card with the rule.
  - Click to hear the sound (our own synthesized chimes), Ctrl+click to see the rule.
  - The home page runs NeverSink's real strict filter on about 40 sample drops, falling back to a hand-made pile.
- **Editor:** presets, rules, tier lists (S–F board, mods), custom rules, cosmetic, preview, changelog (what moved, version history), settings, first-visit questions, import/export, share links, game-folder saving (Chrome/Edge), Filter Output dock.
- **Community back end:** publish pipeline (checks, fingerprints, near-duplicates, R2 versions, changes feed), browse, detail, ratings, reports, charts, downloads counted once per person per day. Publishing, rating and reporting need an account, which is parked (see below).
- **Admin panel** (`/admin`): sources, import history, reports queue, numbers. Tester code + `ADMIN_TESTERS`. Signed-in view not yet checked by Mohamed.
- **NeverSink release tracking:** 30-minute cron, release stored in parts through the queue, keeps 3 releases, "what moved" between the last two.
- **Desktop app:** NeverSink downloads and installs, update checks.
- **Tests:** 161 Worker tests (`cloud`, `npx vitest run`), 15 web tests (`web`, `npx vitest run`). Typechecks: `cloud: npm run typecheck`, `web: npx tsc -b`.

## Parked (behind `FEATURE_POE_SYNC`, off)

pathofexile.com sign-in (real and practice), account sync, the old dashboard flow. Code and tests kept; `/oauth/*` and `/demo/*` return 404 and every button and text is hidden. See [FUTURE-GGG.md](FUTURE-GGG.md).

**What an "account" is today:** a `users` row keyed by the GGG `account_uuid`, created by GGG OAuth (or the practice sign-in), with a session cookie. Published filters, ratings and reports belong to that account. With sign-in parked, nobody can publish, rate or report until publisher keys (plan section 2, Phase 4) replace it. See [DECISIONS.md](DECISIONS.md).

## In progress / not built

- Preview "done means" (section 7.4): side-by-side screenshots against an in-game shot (needs an in-game screenshot from Mohamed), phone-width check, desktop app use.
- Publisher keys (Phase 4), Turnstile, canonical hash per section 5, content-addressed R2.
- Desktop app: filter browser, follow + ETag updates, what-changed diff, preview.
- Builder simple/raw modes, compare mode, CodeMirror editor, build importers (Phase 5), game-data package.
- Playwright (waiting for Mohamed's OK), price data (Mohamed to choose a source).

## Broken / known issues

- URL sources added in the admin panel are stored but can't be used as editor bases yet.
- The editor's old preview CSS (`.lp-*` in `editor.css`) is now unused and can be removed.
