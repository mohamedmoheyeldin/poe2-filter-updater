# Roadmap

Phases from [MASTER-PLAN.md](MASTER-PLAN.md) section 12. ✅ done · 🟡 in progress · ⬜ not started.

## Phase 0: inventory and docs ✅
- [x] STATUS, HANDOFF, ROADMAP, DECISIONS, DEPENDENCIES, CHANGELOG, FUTURE-GGG, MASTER-PLAN
- [x] What an "account" is today, and conflicts with the plan (DECISIONS)
- [x] pathofexile.com sign-in parked behind `FEATURE_POE_SYNC` (off), entry points removed from the UI

## Phase 1: preview overhaul 🟡
- [x] Ground scenes we own (canvas), labels scattered and pushed apart like in game
- [x] Beams with glow and animation; temporary beams fade
- [x] Minimap with icon shape, colour and size
- [x] Hidden items off by default; toggle and Hold Alt show them dimmed with the rule
- [x] Rarity name colours when the filter doesn't set one
- [x] Hover: rule card (and sound if turned on); click: sound; Ctrl+click: rule text
- [x] Paste an item from the game: which rule catches it (editor Item Library)
- [x] One component on home, filter pages, publish page and the editor (frame)
- [ ] Strictness / style / phase switches next to the scene on the home and filter pages
- [ ] Phone-width pass
- [ ] Side-by-side with an in-game screenshot in `docs/preview/`, Mohamed signs off
- [ ] Visual regression snapshots (after Playwright is approved)
- [ ] Desktop app shows the same preview
- [ ] Font: Fontin if its licence allows (now Alegreya SC, OFL)

## Phase 2: foundations ⬜
- [ ] filter-core canonical hash per section 5 (sort list values, keyword case, raw_hash) with the tests it asks for
- [ ] game-data package (RePoE PoE2 fork, pinned)
- [ ] Desktop app: community filters, changes feed, local edits, update prompt

## Phase 3: catalog + templates ⬜
- [ ] Template library pages; app filter browser; follow + ETag manifest updates

## Phase 4: community publishing with publisher keys (brought forward, 2026-12-07) 🟡
- [x] Publisher keys: name, avatar (class medallion or generated pattern), `Name #tag`, key shown once, backup file and copy, import on another browser, new key, delete profile
- [x] Turnstile (on when its keys are set), rate limits (3 profiles per connection per day, 30 publishes per day, per-key API limit)
- [x] Publish, ratings and reports without accounts; creator pages (`/p/<id>`); "your filter" actions
- [x] Admin: hide and show filters, hide from a report, publisher count
- [ ] Turnstile keys set in Cloudflare (Mohamed)
- [x] Admin behind Cloudflare Access: code ready (`cloud/src/admin/access.ts`); switch on in the dashboard (Mohamed)
- [x] Desktop app: import the key (keychain)

## Editor: everything FilterBlade has, and better (owner's request, 2026-12-07) 🟡
Compared with filterblade.xyz (PoE2), tab by tab:
- [x] Global one-click edits (Themes): remove sizes, colours, sounds, icons, beams; maximize, shift or scale sizes; transparency (`recipe.global`)
- [x] Global filter themes (Themes): edit a look shared by many rules once
- [x] Auto-adjust for build: campaign (class) and endgame (weapons and off-hands you use), independent
- [x] Customize: every rule by section with show/hide, look, reset per rule and per group (Rules tab)
- [x] Simulate: random loot, item library, paste an item from the game, design an item, area level (Preview tab)
- [ ] Customize: top-level categories like FilterBlade's (Currency & Rewards, Endgame, Campaign, Miscellaneous) with item icons (our own icons, no game art)
- [ ] Simulate: click any dropped item to edit its rule in place (now Ctrl+click opens the rule)
- [ ] Review changes: one page listing every change, each with undo (now "Only my changes" in the output)
- [ ] Filter structure view and "test a local .filter file" (Advanced)
- [ ] Game mode switch (Softcore / Hardcore / SSF) next to strictness (SSF exists as a checkbox)
- [ ] Start page "Get started" cards in the editor (Auto-adjust, Strictness, Customize, Style, Export)
- [ ] Modules: reusable sets of changes (we have skins; extend to "modules" with publisher keys)

## Phase 5: build-based filters ⬜
## Phase 6: GGG integration (future only, see FUTURE-GGG.md) ⏸
## Phase 7: extras ⬜

## Earlier work already done (before this plan)
Editor (poe2filter.com layout), version history, first-visit questions, what moved, admin panel, community back end, NeverSink release tracking, dispatch-only website workflow.
