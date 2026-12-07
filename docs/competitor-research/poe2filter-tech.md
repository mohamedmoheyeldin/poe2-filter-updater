# poe2filter.com: how the preview works (studied 2026-12-07)

Read-only study: one headless load of the public `/preview` page (rendered DOM saved under
`Downloads\poe2filters-research\poe2filter\`, not in the repo), plus the owner's screenshots of the
hover states. Nothing was copied; we rebuilt the ideas in our own code.

- **Stack:** Angular (component styles inlined), images on `static.poe2filter.com`.
- **Scene:** one large in-game screenshot as background (`/poe2-bg1-large.webp`), with a dark
  vignette gradient on top (transparent centre, about 60% black at 92%, black at the edge).
- **Layout:** labels in columns ("label-column"). Each column holds stacks of up to 6
  ("--stack-last-index-in-chunk: 5"). Each slot is shifted sideways by
  `(last - index) * --stack-diagonal-step (10px)` in a per-stack direction, so piles slant like drops.
- **Two layers:** beams ("stacked-effects-only") and labels ("stacked-label-only") are drawn
  separately, so beams sit behind every label.
- **Beams:** one PNG per colour, with phase classes:
  - `beam-phase-in`: puff in over 150 ms, scale 2 → 1, blur 4px → 0, opacity 0 → 1, origin at the
    bottom.
  - `beam-phase-out`: the reverse over 100 ms.
  - `idle-visible` and `idle-hidden`.
  - Hovering a label puffs out every other beam; only the hovered item's beam stays.
- **Labels:** 15px text, padding 6/5px, 4px side margins, tight line height. The label's text colour
  also drives a hover glow ("glow-hover") with a dirt-noise texture blended on top.
- **Hover card:** icon, price and sparkline (economy data), description, "Shown by <rule>",
  "Ctrl-click to go to rule".
- **Options:** Use item level as area level, Always show beams, Alert sounds on hover, Proximity
  label glow, a "Hold Alt" badge (shows hidden items), and 4 backgrounds.

**Our version:**
- **Kept:** CSS-only beams with the same puff phases; diagonal piles; hover focus that dims other
  beams; a glow in the label's own colour; Hold Alt; sound on hover; Ctrl+click opens the rule.
- **Backgrounds:** our own drawn scenes, the player's own screenshot (kept in their browser), and an
  owner-approved image folder.
- **Prices:** none until a price source is chosen (owner's decision).
