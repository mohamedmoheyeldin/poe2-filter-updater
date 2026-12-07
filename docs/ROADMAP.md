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

## Phase 4: community publishing with publisher keys ⬜
- [ ] Publisher keys (name, avatar, public ID, key backup/import), Turnstile, rate limits
- [ ] Publish, ratings and reports without accounts; admin behind Cloudflare Access

## Phase 5: build-based filters ⬜
## Phase 6: GGG integration (future only, see FUTURE-GGG.md) ⏸
## Phase 7: extras ⬜

## Earlier work already done (before this plan)
Editor (poe2filter.com layout), version history, first-visit questions, what moved, admin panel, community back end, NeverSink release tracking, dispatch-only website workflow.
