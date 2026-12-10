# Other filters and tools (research 1E, study only, nothing copied)

Checked 2026-12-10. Nothing here is copied into the project; it shaped the design only.

| Tool | What it does about leveling / class | Lesson | Source |
|---|---|---|---|
| NeverSink / FilterBlade (PoE2) | Strictness levels; uses `AreaLevel` inside one file so a filter is a leveling-to-endgame filter; class/build options are chosen by hand on the website. | Players already expect one file per strictness; switching strictness by hand mid-league is a common complaint. | https://www.pathofexile.com/forum/view-thread/3693141 ; https://maxroll.gg/poe2/news/filterblade-launch-for-path-of-exile-2 |
| poe2filter.com | Website generator with presets and a preview. | Preview matters; no log reading. | https://www.pathofexile.com/forum/view-thread/3630063 |
| Exile Advisor | Picks the base filter's strictness by character level (noted in MATCH-MY-CHARACTER.md 2026-12-09). | Strictness-by-level exists elsewhere; don't claim "only tool". Class layer, Why Hidden and orchestration are the difference. | project doc |
| Awakened PoE Trade, Exile-UI, PoE Overlay II | Overlays over borderless games, reading the log for some features (whispers, area). | Overlay + log reading are tolerated when display-only; they ask for borderless windowed. | https://www.pathofexile.com/forum/view-thread/3474232 ; https://pathofexile.com/forum/view-thread/3637217 |
| Leveling guides (maxroll, domistae) | Level targets per act, ascendancy timing. | Used for phase cut points and "over-leveled" margins. | see poe2-1.0-facts.md |

Player complaints seen across these: hiding something valuable by accident ("why didn't my filter show X"),
forgetting to change strictness when entering maps, class-specific filters going stale on patch day.
Hence: Always Show Valuables by construction, Why Hidden, and data packs.

Chinese/Korean/Russian community filters (poe2db.tw, tieba, inven, poe.ru): not studied in depth this round
(**open**); they follow the same AreaLevel strictness pattern as far as could be seen.
