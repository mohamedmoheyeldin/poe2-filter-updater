# Website v2: filter editor (branch `dev`, formerly `website-v2`)

Goal: a free filter editor on poe2filters.com that looks and works at least as well as
poe2filter.com and FilterBlade, built on the base filter, with every feature kept up to date
automatically when the rules change.

Sources used:
- **poe2filter.com:** the owner's screenshots of every tab and dialog, and the site's own help
  text (read 2026-12-07). The app itself is client-rendered and couldn't be fetched.
- **FilterBlade:** the app text (`/?game=Poe2`, read 2026-12-07). `/About` returned 403.
- We copy **features and layout ideas only**: no text, images, logos or game art. Grinding Gear
  Games' logo and art can't be used; we have our own crest (`cloud/public/img/logo.svg`).

Status: ✅ done · 🟡 partial · ⬜ to do · ❓ needs a decision from the owner

---

## 1. Look and layout (match poe2filter.com)

| Element | poe2filter.com | Ours | Status |
|---|---|---|---|
| Page | Dark page; gothic backdrop at the sides; content in a centered dark column | Same layout with a CSS-drawn vaulted backdrop (no game art) | ✅ |
| Font | Small caps everywhere (Fontin-like) | Alegreya SC (OFL) for all UI text, Cinzel for titles | ✅ |
| Top left | "Log in on pathofexile.com"; Output · Examples · About · Help · Feedback | Same links (Log in, Output, Examples, About, Help, Feedback) | ✅ |
| Top right | "Active filter: ▣ name (Change)" + small icons | Same; Change opens the Filter selector | ✅ |
| Logo | Large, centered over the backdrop | Our crest, centered | ✅ |
| Nav bar | Icons + tabs: Presets, Rules, Tier Lists, Custom Rules, Cosmetic, Preview · right side: Changelog, Settings, layout, help. Active tab gold-brown | Same tabs, order and icons (our own SVG icons) | ✅ |
| Section titles | Centered small-caps title + centered one-line subtitle | Same | ✅ |
| Explainer boxes | Gold-bordered boxes, "(I understand, dismiss)", × | Same, remembered per box | ✅ |
| Bottom bar | Sticky: pin · Import ▾ · Select game folder (blue) · Log in to sync · Copy to clipboard · link ▾ · ↑ · Reset | Same buttons and order; no filter name down there | ✅ |
| Filter Output | Docked panel under the page, "Filter Output ▾", dock left/right/bottom, close | Docked at the bottom, opens and closes, jump to a line | 🟡 (no side docking) |
| Tooltips | Hover an item: name, value, description, "Shown by …", Ctrl-click to go to the rule | Name and tier on hover; Ctrl+click opens the rule in Filter Output (prices ❓ see §9) | 🟡 |

## 2. Presets tab

| Feature | Status |
|---|---|
| "Select where you are in the game": Campaign (level 1), Interludes (55), Progressing Maps (70), Early Endgame (80), Late Endgame (90+), Very Late Endgame (95+). Tiles with art: ours are drawn, not game screenshots. Each maps to a the base filter strictness | ✅ |
| Game mode & economy: League / Hardcore / SSF checkboxes. the base filter ships no HC/SSF variants; SSF lowers the strictness one step | 🟡 (SSF done; no Hardcore option, the base filter has no HC version) |
| Text under the tiles describing what the preset does | ✅ |
| Customize Styles: live label strip on a ground (top currency, uniques, gear, gold), "Change top-tier label styles", "Transparent gold" | ✅ |
| Tiered label styles: Label colors (Default / Accent, neutral / Accent, tiered), Label sizes (Default / Larger / Increasing), Starting tier slider, Default size slider | ✅ |
| Select your class: Warrior, Mercenary, Ranger, Huntress, Monk, Witch, Sorceress, Druid. During the campaign it hides normal and magic weapons the class can't use (our own drawn emblems, not portraits) | ✅ |
| the base filter style (Normal, Dark Mode, Vaal, …) | ✅ (moves to Presets) |

## 3. Rules tab

| Feature | Status |
|---|---|
| Every the base filter section with show/hide per rule, grouped like the filter | ✅ (with section chips and per-rule look editing) |
| Per-rule tutorial and explainer | 🟡 (one explainer for the tab) |
| Ctrl-click a rule title to jump to it in Filter Output | ✅ |

## 4. Tier Lists tab

| Feature | Status |
|---|---|
| Sub-tabs: Currency, Uniques, Chance Bases, Gear Bases, Jewelry Bases, Items, Mods | ✅ (Currency, Uniques, Chance Bases, Gear Bases, Jewelry Bases, Items; Mods ⬜) |
| Columns S (purple) · A (red) · B (orange) · C (yellow) · D (white) · E (visible) · F (hidden), colored header bars (ranked from the base's own importance tags) | ✅ (no price thresholds yet, see §9) |
| Items grouped by category inside each column (Currency, Ancient Runes, Delirium, Omens, …) | ✅ |
| Drag and drop between tiers; ↺ to undo one item; "Reset changed tiers" / "Reset all changed tiers" | ✅ (also tap-to-move on phones) |
| Search ("Find an item") | ✅ |
| Explainer per sub-tab | ✅ |
| Category filter ("Currency types: Common"), Uniques "Always group by base type", Gear "Item class", "Simulate area level" | 🟡 (Category filter done) |
| Economy selector (League / HC / Standard) and price thresholds per tier ❓ | ⬜ needs price data (§9) |
| Mods tier list (Perfect / Good / Neutral / Bad) | ⬜ only where the base filter tags mods |

## 5. Custom Rules tab

| Feature | Status |
|---|---|
| Add custom rule (builder: conditions + look), ordered, on/off | ✅ |
| Free-text rules: Insert at top / Insert at bottom side by side, with warning | ✅ (line-by-line check is extra) |
| Links to the official item filter guide | ⬜ |

## 6. Cosmetic tab

| Feature | Status |
|---|---|
| Label size slider (whole filter) | ✅ |
| Drop tier styles: Currency / Items / Uniques / Chance Bases; rows S…F with threshold, Hide, Highlight (beam + icon), Sound, Example label, "…" full editor | ✅ (for all six pages) |
| Smaller & transparent hidden items: Equipment (Gear, Jewelry, Flasks & Charms), Currency, Stacked currency (Gold, Verisium), Gems, Uniques | 🟡 (per page: Gear, Jewelry, Other equipment, Currency, Uniques) |
| Custom cosmetic rules (+ explainer about Continue) | ✅ |
| Cosmetic presets; Skin gallery button | ✅ |

## 7. Preview tab

| Feature | Status |
|---|---|
| Ground with labels, beams, icons; grounds Woods / Desert / Jungle / Caves | ✅ (drawn textures) |
| Item library: paste an item (Ctrl+C in game, Ctrl+V anywhere), Design item, Clear | 🟡 (paste and save done; Ctrl+V anywhere ✅; Design item ⬜) |
| Random loot: Area level, Size, Include identified, Generate loot pile | ✅ |
| Drop tier examples: Currency, Unique, Gold; Leveling preset examples; Custom rules examples | 🟡 |
| Options: Use item level as area level, Always show beams, Alert sounds on hover ❓ (no game sounds), Proximity label glow | 🟡 (beams and glow done; sounds ❓) |
| Hover tooltip / click to see the deciding rule | ✅ (item tester) |

## 8. Filter selector (Active filter → Change)

| Feature | Status |
|---|---|
| My Filters: local filters (version, updated, "Account: yes/no"), Create new filter, Create new skin, duplicate, upload to account, delete, rename | ✅ (Open, Duplicate, Delete, New filter, New skin, Import; rename in Settings) |
| Followed Filters (up to 5): read-only, updated from the author | ✅ (follow + update offer) |
| Skin Gallery & Filter Gallery: search, Featured / Recent / Trending / Popular, preview strip, link, Use | ✅ |
| Inherit sections from a master filter or skin; lock and detach | ⬜ |
| Choose which sections to import (e.g. only cosmetics) | ⬜ |

## 9. Saving, syncing, importing

| Feature | Status |
|---|---|
| Download .filter | ✅ |
| Select game folder → Save to file directly into `Documents/My Games/Path of Exile 2` (Chrome/Edge folder access), remembered | ✅ (Chrome/Edge; Download elsewhere) |
| Copy to clipboard | ✅ |
| Log in to sync (our GGG OAuth; demo until GGG approves): keeps the filter on the PoE account, also for consoles | ✅ |
| Auto-update after the rules change (FilterBlade: Patreon only) | ✅ free for everyone |
| Share link; import from link, clipboard or file | ✅ |
| Import a `.filter` file built on the base filter: we work out your tier moves and look changes | ✅ |
| Price data (in-game exchange / trade values every few hours) for tier thresholds and tooltips | ❓ needs a third-party price source (e.g. poe2scout or poe.ninja): owner decides |

## 10. Other

| Feature | Status |
|---|---|
| Changelog tab: rule updates notes, plus which items moved tiers in the new release | ✅ ("What moved" compares the two newest stored releases) |
| Version history: restorable copies saved on download, save to file, publish, or by hand | ✅ (in this browser, 30 per filter) |
| First visit: three questions (stage, class, look), then the Preview | ✅ |
| Admin panel (`/admin`): sources (pause, check now, history, add a URL source), reports queue, numbers | ✅ (testers named in `ADMIN_TESTERS`) |
| Settings: game folder, label size, reset, account | ✅ |
| Keyboard: Ctrl+S save/sync · Ctrl+Z/Y undo/redo · P/F/T/C/O/V tab keys · Ctrl+V paste item | ✅ |
| Undo/redo, "My changes" review list | ✅ (FilterBlade has "Review changes"; poe2filter doesn't) |
| Syntax check of the whole filter and of custom rules | ✅ |
| Mobile and tablet layout | 🟡 |

## Order of work

1. Look: shell, nav, top bar, bottom bar, output dock, explainers (§1).
2. Presets tab (§2), Tier Lists in S–F columns with categories (§4), Cosmetic drop tier styles (§6).
3. Filter selector dialog (§8), game folder saving, `.filter` import (§9).
4. Preview additions (§7), Rules tab (§3), Changelog and Settings (§10), keyboard shortcuts.
5. Price data, after the owner decides on a source.
