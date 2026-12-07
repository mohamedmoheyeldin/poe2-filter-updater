# Gap list, December 2026

Full write-up with sources: https://claude.ai/artifact/P8zuG5Hn686nMgfWTKBEPL (Claude Doc).
Compared: FilterBlade, poe2filter.com, Demon Filter, AnnulFilter, Chromatic PoE, Shudrum's
script filter, Pecham's filter, and the Maxroll, Mobalytics, boostmatch and exitlag guides.

| # | Gap | Who has it | Status |
|---|---|---|---|
| 1 | Search and share cards: robots, sitemap, per-page titles, Open Graph, JSON-LD | everyone with traffic | done (`cloud/src/seo.ts`) |
| 2 | Install guide + "which strictness?" | Mobalytics, Maxroll | done (`/guide`, `cloud/src/shared/guide.ts`) |
| 3 | Visible prices, history, tier changes | poe2filter.com | done inside filters: league, source and update time on filter and publish pages and in the editor (Eldin removed the separate /prices page) |
| 4 | Console via account sync | FilterBlade, poe2filter.com | blocked on GGG (FUTURE-GGG.md) |
| 5 | Custom price cutoffs, economy per filter (league, HC, SSF) | poe2filter.com | templates thread |
| 6 | Price and trend on the preview hover card | poe2filter.com | preview thread |
| 7 | Color-blind and minimal looks | Demon Filter | done (Clear Sight, Ashen Minimal) |
| 8 | Rule search, wiki links, folders | AnnulFilter | editor thread |
| 9 | Quest and gem tracker | poe2filter.com | campaign rewards kept as a document (`docs/campaign-rewards.md`), no page for now (Eldin) |
| 10 | One-click save to the file on disk | poe2filter.com | done (filter pages, `web/src/lib/game-folder.ts`) |
| 11 | Desktop app reloads the filter, works offline | Chromatic PoE | planned |
