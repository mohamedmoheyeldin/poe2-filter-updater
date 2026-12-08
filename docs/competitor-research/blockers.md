# Blockers for the owner

## 1. Browser click-through of FilterBlade and poe2filter.com (Playwright)

- **What was tried:** a background agent was to open both sites with the Playwright browser tools, click
  every tab and dialog, take screenshots and record network calls (spec, "Competitor research").
- **Why it stopped:** the session's safety check refused to start browser automation (the standing
  rule for this project is "never open or drive the browser; the owner watches pages themselves").
- **What you need to do (pick one):**
  1. Allow it: tell Claude in the morning "you may use Playwright headless for the competitor
     research". The research brief is ready to run.
  2. Or do a quick pass yourself and drop screenshots into `docs/competitor-research/screenshots/`.
     Most useful: FilterBlade's sound picker, the Simulate hover tooltip, Themes, and the Modules list.

## 2. REA (Reverse Engineer Anything)

- **Why not installed:** `npx rea-agents@latest setup` changes Claude Code's own setup and needs a
  restart of Claude Code, which an unattended run can't do safely.
- **What you need to do:** if you want it, run the setup yourself from a folder outside the project,
  restart Claude Code, and say so.

## 3. Real game alert sounds in previews

- The game's alert sounds belong to Grinding Gear Games, and we can't ship copies of them. The
  preview plays our own made-up tones, one per sound number, clearly marked "approximate".
- **What you need to do:** nothing now. If GGG allows it later, swap in their files.

## 4. Sign-in providers for ratings (Discord / GitHub / email link)

- Ratings need a signed-in user. Today the only sign-in is Path of Exile (demo mode until GGG approves).
- **What you need to do:** create a Discord and/or GitHub OAuth app for poe2filters.com and put
  the secrets in `.dev.vars` (local) and Worker secrets (production). Until then, ratings work with
  the existing (demo) sign-in.
