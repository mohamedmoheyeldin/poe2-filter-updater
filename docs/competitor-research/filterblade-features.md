# FilterBlade: features

Known from its app text (`/?game=Poe2`, 2026-12-07) and the spec's initial findings:
- **Start:**
  - Load auto-save?
  - Get-started cards: Auto-adjust for build, Strictness, Customize, Game mode, Modules, Default
    colours, Export.
- **Customize:**
  - Tier rows S–E with show/hide and live labels; drag items between tiers; add base types; extra
    conditions.
  - Style editor: colours with on/off, font size, copy/paste/reset style, beam + temporary, 13 icon
    shapes.
  - Sounds: none / normal / positional / custom, sound packs, volume, keep drop sound.
- **Themes:** named style groups shared by many rules; global one-click edits.
- **Simulate:** generate loot, paste an in-game item, configure an item; the hover tooltip shows the
  matched rule, with "Find in Customizer".
- **Advanced:** My Modules, Review changes, Filter Structure, Test Local Filter, save-file download
  and load.
- **Export:** a 3-step wizard; Sync Auto is premium (Patreon); one-time Sync; Download (all
  strictnesses as ZIP or individual files).
- **Tech:** one large JS bundle, AWS API Gateway backend, analytics and ads.

Our answer is in [take-improve-avoid.md](take-improve-avoid.md).
Not yet studied in a real browser (see [blockers.md](blockers.md)).
