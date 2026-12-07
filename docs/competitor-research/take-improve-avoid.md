# Take, improve, avoid

## poe2filter.com

- **Take:**
  - Stage-based presets (Campaign → Very Late Endgame).
  - S–F tier columns with coloured headers and categories.
  - Cosmetic drop-tier rows.
  - The docked live Filter Output.
  - Paste an item (Ctrl+C in game) to test it.
  - Random loot and ground backgrounds.
  - "Active filter (Change)" opening one dialog for My / Followed / Skin / Filter galleries.
  - Saving straight into the game folder.
- **Improve:**
  - Ratings and real previews in the galleries.
  - Charts per class and purpose.
  - A plain-language list of changes ("diff summary").
  - Automatic updates of customized filters (done: recipes are re-applied to every NeverSink release).
  - A desktop app that keeps everything current.
- **Avoid:**
  - Long explainer walls (we keep ours short and dismissible).
  - Mixing account-only features into the free flow.

## FilterBlade

- **Take:**
  - Depth: per-rule style editor with copy and paste style.
  - Sound modes and volume.
  - Themes (one change restyles every rule using it).
  - Simulate hover tooltips showing the matched rule.
  - "Review changes".
  - Build auto-adjust by class.
- **Improve:**
  - Free auto-update (theirs is Patreon-only).
  - No ads.
  - Ratings and visual previews in the module list.
  - One simple flow instead of many separate screens.
- **Avoid:**
  - Ads and support prompts.
  - Features hidden behind a paid tier.
  - A dense sidebar with seven top-level sections.

## Decisions for our build

1. **Builder:** keep poe2filter.com's tab layout (done on `website-v2`). Add:
   - a Simple mode (plain-language switches);
   - a Raw view with live errors;
   - copy and paste style;
   - version history.
2. **Previews:** one shared preview component (website, filter pages, desktop app) with:
   - backgrounds (woods, desert, caves, jungle, crypt, snow, busy fight);
   - beams and minimap icons;
   - approximate sounds;
   - compare mode;
   - item search.
3. **Community:**
   - every published filter has a page with a preview, a diff summary, base credit, versions,
     downloads and ratings;
   - charts by class, purpose and trending;
   - near-duplicate warnings.
4. **Local app:** follows community filters through a small changes feed; never overwrites local edits.
