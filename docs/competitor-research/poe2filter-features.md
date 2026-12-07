# poe2filter.com: features

The full per-screen inventory, with our status for each feature, is in
[../WEBSITE_V2.md](../WEBSITE_V2.md) (sections 1–10). It was built from the owner's screenshots and
the site's help text.

Behind the scenes (from the help text and page metadata): an Angular single-page app on Cloudflare.
- **Sync:** PoE OAuth with PKCE; the filter is created in game as "poe2filter".
- **Saving:** "Select game folder" uses the browser's folder access, with Download as the fallback.
- **Prices:** currency every 4 hours from the in-game exchange; uniques daily from trade.
- **Sharing:** master filters and skins with inherited, locked sections; followed filters (up to 5);
  skin and filter galleries.
- **Keyboard:** Ctrl+V item paste, Ctrl+click a rule to see it in the output, Ctrl+S, and letter keys for tabs.

Not yet studied in a real browser: sounds on hover, the label font and rendering, and network calls
(see [blockers.md](blockers.md)).
