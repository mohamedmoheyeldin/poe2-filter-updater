# Decisions

Dated. **Open** items need Mohamed's answer; nothing irreversible is decided without him.

## 2026-12-07

### Made (reversible)
- **pathofexile.com sign-in parked** (plan 0.6). `FEATURE_POE_SYNC` var, off in `wrangler.jsonc`, on in tests. Off: `/oauth/*` and `/demo/*` return 404; the editor's "Log in on pathofexile.com", "Log in to sync", the Account settings panel and sign-in texts are hidden; the site header has no "Sign in". Code and tests kept. Turn back on by setting the var to `"on"`.
- **One preview component.** The React `LootPreview` is used on the website. The editor (vanilla TS) shows it through `/embed/preview` in a same-site frame (postMessage), not a second copy. `/embed/*` pages allow `frame-ancestors 'self'`; every other page stays `'none'`. The desktop app can load the same page.
- **Preview font:** Alegreya SC (SIL OFL), already self-hosted. Fontin is the game's look but its licence must be checked first (see Open).
- **Preview sounds:** our own synthesized chimes (WebAudio), no game audio.
- **Preview grounds:** our own canvas art; the player's own screenshot (kept in their browser); `/img/grounds/` only for images Mohamed has the rights to. No game screenshots shipped.
- **Desktop app stack (plan section 3):** Tauri 2 (web front end), so it can show the shared preview page directly.
- **Home page preview** fetches NeverSink's real strict filter from `/api/editor/base`. While the beta gate is on in production that route is closed to the public, so visitors see the hand-made fallback pile.

- **Filter header (owner's request):** filters made here get our header (name, version from 0.1.0, author PoE2 Filters, co-author the player, our links). NeverSink's filter is MIT-licensed, which requires keeping his copyright line and the licence text in copies, so they stay in a "Based on" section at the end of the header. Plain NeverSink downloads (desktop app) keep his original header.
- **Class medallions** are our own symbols drawn in the game site's style. GGG's class art and emblems aren't used (no permission).
- **Privacy policy and terms** rewritten to match the product with sign-in parked (no accounts). Real-money trading lines removed at the owner's request.

### Open
1. **Publishing, rating and reporting are closed** while sign-in is parked, because they were built on GGG accounts. The plan's answer is publisher keys (Phase 4). Do you want that brought forward (it's mostly back-end work on the existing pipeline), or is it fine closed until then? The publish page says publishing "isn't open yet" and won't need an account.
2. **"Account sync is coming" on the About page.** Plan 0.6 says no "coming soon" sync promises unless you ask; you asked for this text earlier. Keep it or remove it? It's still there, plus the FAQ "Can I sync filters to my Path of Exile account?".
3. **Fontin** for labels: check exljbris's licence for web embedding; switch only if it allows it.
4. **Admin access:** tester codes now; Cloudflare Access before public launch (plan section 2). Needs your Cloudflare account.
5. **Price data source:** poe.ninja PoE2 economy data (check its API terms, credit it) now, or wait for GGG's currency exchange API (future phase). Until then tiers come from NeverSink.
6. **Playwright:** OK to install browsers for end-to-end and visual tests?
7. **Data model differences vs plan section 11** (working code kept):
   - Owners are `users.account_uuid` (GGG), not `publishers`; a `publishers` table would be added in Phase 4 with `poe_account_id NULL`.
   - R2 layout is `filters/{id}/versions/{v}/filter.filter`, not content-addressed `filters/{raw_hash}.filter`. Duplicates are already refused through the `content_hashes` table, so content-addressing would only save storage. Change it?
   - Fingerprint (`cloud/src/filter/fingerprint.ts`) sorts the lines inside a rule but not the values inside a list, and doesn't normalize keyword case or store a raw hash. Phase 2 will bring it to section 5.
   - Downloads are counted in `download_days` (one row per person per day, hashed IP) rather than one aggregated count per filter per day.
8. **Queues:** the Worker already uses Cloudflare Queues (release download in parts, sync jobs, rebases). Plan section 3 says no queues unless needed: they're needed because a release has more files than one invocation may fetch. Keep?
9. **Editor:** the plan's section 9 asks for CodeMirror 6 with the preview beside it; the current editor follows poe2filter.com's tabbed layout (your earlier direction). Add a CodeMirror "raw" mode inside it (planned "raw mode"), or replace the editor?
