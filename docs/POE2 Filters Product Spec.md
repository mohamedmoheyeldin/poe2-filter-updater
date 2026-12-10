# POE2 Filters Product Spec

> **Note (December 10, 2026):** publishing, publisher profiles, ratings, reports and top lists were retired. Mentions of them below are history. See [RETIRED-PUBLISHING.md](RETIRED-PUBLISHING.md).

Dec 7, 2026 · @Mohamed Moheyeldin

## Instructions for Claude Code

Treat this spec as the full picture, not a checklist. Before building or changing any feature, review it against the whole project and improve it so every part fits together.

1. **Read the whole spec first.** Then read the current code in `C:\Projects\poe2-filter-updater` and the website code. Map what already exists to the sections below.
2. **Audit what is already built.** For every existing feature, write down how it could be better, simpler, faster or more consistent with the rest of this spec. Fix the gaps before adding new features.
3. **Check every feature from three angles:**
   - **End user:** Is it obvious, quick and pleasant for a player who just wants a good filter?
   - **Logic:** Is the data model shared across the website, the app and the API? Are edge cases, errors and offline use handled?
   - **UI:** Does it look polished and consistent with the rest of the product, on desktop and mobile?
4. **Keep one source of truth.** The website, the local app and any scripts use the same filter manifest schema, naming rules and validation code. Never duplicate logic in two places when it can be shared.
5. **Improve the spec where it falls short.** If a better design than this spec exists, write a short note in the progress log explaining the trade-off, then implement the better option when it clearly fits the goals in the next section. Never stop to wait for approval.
6. **Finish each feature fully.** Every feature ships with tests, loading and empty states, error messages a player understands, and a short entry in the changelog.
7. **Re-check the whole picture after each phase.** Confirm new work did not break or clash with earlier features, and update this spec if decisions change.

## Overnight autonomous run rules

Claude Code runs unattended, often overnight. The goal is to finish as many tasks as possible, safely, so the owner wakes up to working, reviewable progress on a separate branch.

- **No approvals needed.** Never stop to ask. Take the most reasonable reading, record the decision in the progress log, and keep going.
- **Never get stuck.** After 3 failed attempts or about 30 minutes on one problem, log why, leave a clear TODO in the code, and move to the next task. Come back to skipped tasks at the end if time allows.
- **Branch rules.** Work on the existing working branch if there is one, otherwise create `feature/poe2filters-platform` from the latest main. Never commit to, merge into or push to main, and never open a merge into main. Push the branch to the remote after every finished task so local and remote stay in sync. Never force-push.
- **Small, safe commits.** One logical change per commit with a clear message. Run lint, tests and the build before every commit, and never commit a broken build. A test that cannot pass yet is marked skipped with the reason logged.
- **Progress log.** Keep `docs/progress-log.md` updated after every task: done, in progress, skipped and why, decisions made, questions for the owner, and how to run or test what changed. Put a short summary at the top that can be read in two minutes.
- **No live changes.** Never deploy to production or change real Cloudflare resources, DNS or the live site. Use local development (`wrangler dev` with local D1 and R2) and preview environments only.
- **Nothing destructive.** No deleting data, branches or files outside the project, and no rewriting git history.
- **Secrets stay out of git.** Use `.dev.vars` and environment variables, listed in `.gitignore`.
- **Be polite to outside sites.** Keep request rates low and cache responses for Grinding Gear Games, GitHub and competitor sites. No scraping beyond what their terms allow and no automated account actions.
- **Dependencies.** Prefer well-maintained packages and note each new one in the log.

**Local testing, tooling and research**

- Run tests, lint, type checks, builds and Playwright tests locally. Do not trigger GitHub Actions during overnight runs.
- Prepare GitHub Actions workflows for later (app build and release, website and API tests, preview deploys). Commit them disabled, with a manual trigger only (`workflow_dispatch`), until the owner turns them on.
- Use the latest stable versions of frameworks and dependencies. Check official docs before implementing, and upgrade outdated packages when the build and tests still pass.
- Study competitors in depth: use their sites, and inspect their public pages and network requests to understand how previews, sounds and flows work. Rebuild the ideas in our own code. Never copy their code, images or sounds, and never bypass logins or protections.

Downloads go in `C:\Users\Eldin\Downloads\poe2filters-research\`. Anything that needs a person goes in the blockers list for the morning (see the competitor research workstream).

## Vision and principles

POE2 Filters (poe2filters.com) is a free, community-driven home for Path of Exile 2 loot filters: browse, preview, customize, share and keep filters up to date, on the website and in a local desktop app.

- **Free, always.** No paywalls, no paid tiers, no Patreon-locked features. The project is run by one individual, not a company, and does not collect money from users. Anyone can contribute.
- **Community first.** Every filter credits its original author and any filter it was based on.
- **Follow Grinding Gear Games' rules.** Use only official, approved APIs. Respect rate limits and their terms of use. Never automate anything in the game client itself.
- **Trusted sources.** Pre-made filters come only from sources an admin has approved, such as the base filter.
- **Light on the servers.** Heavy work happens once, when a filter is saved, never on every page view or download.
- **Polished and simple.** A new player should get a good filter in under a minute. An expert should be able to tune every rule.

## System architecture

&#91;embedded content: system architecture · website, app, storage, background jobs\]

The website, the local app and the admin panel all talk to one API on Cloudflare Workers. Filters live in R2, everything searchable lives in D1, and hot lists are cached at the edge. Background jobs import trusted sources and keep custom filters and tier lists current. Account sync connects later, once Grinding Gear Games approves it.

The local app checks GitHub Releases separately for its own updates.

## Filter sources and admin panel

An admin-only panel controls which outside filters appear as trusted pre-made templates. Only the site owner can add sources.

**Source record fields**

| Field | Example |
| --- | --- |
| Name and author | the base filter |
| Type | GitHub repo, direct download URL, PoE item filter ladder entry |
| Location | Repo and folder path, or URL |
| Variants to import | Strictness levels, Economy or Stable versions, styles |
| Check interval | Every 1 to 4 hours |
| License and credit text | Shown on every filter page built from it |
| Status | Active, paused, failed |

**Import job behavior**

- A scheduled Cloudflare Worker checks each active source on its interval and only downloads when the version or file hash changed.
- New versions are parsed, validated (see Validation) and stored as a new template version. Old versions stay available.
- Community filters based on a template are flagged "base updated" so their owners and the app can rebase them (see Builder).
- Failures are logged in the admin panel with the error, and the last good version stays live.
- Admin can preview, approve, pause, re-run or remove any source, and see import history.

**Permission first:** before adding any source, confirm its license allows sharing and modified versions, or get the author's permission. Record this in the source record. Users can only fork filters whose license allows it.

## Filter data model and JSON manifest

Every filter is stored as two files: the game-ready `.filter` file and a `manifest.json` beside it. The website, the app and every script read the same manifest schema, kept in one shared package and versioned with `schemaVersion`.

**Storage layout**

```
filters/{filterId}/versions/{version}/filter.filter
filters/{filterId}/versions/{version}/manifest.json
filters/{filterId}/latest.json        (points to the current version)
index/changes/{hour}.json             (small changes feed the app polls)
```

**Example manifest**

```json
{
  "schemaVersion": 1,
  "id": "flt_8k2m9x",
  "slug": "ranger-deadeye-leveling-soft",
  "name": "Deadeye Leveling - Bonfire",
  "author": { "userId": "u_123", "displayName": "Eldin" },
  "description": "Clean leveling filter for bow builds.",
  "purpose": ["leveling"],
  "classes": ["Ranger"],
  "ascendancies": ["Deadeye"],
  "buildTags": ["bow", "lightning"],
  "strictness": "soft",
  "gameVersion": "0.5",
  "basedOn": { "type": "template", "source": "the base filter", "filterId": "tpl_own_soft", "version": "0.5.2" },
  "version": "1.3.0",
  "changelog": "Louder sound for exalted orbs.",
  "diffSummary": [
    { "area": "currency", "change": "Exalted Orb sound changed to custom alert 2" },
    { "area": "normal items", "change": "Hidden after area level 20" }
  ],
  "contentHash": "sha256:...",
  "blockHashes": ["sha256:..."],
  "customSounds": [],
  "license": "Credit the base filter as the base",
  "createdAt": "2026-12-07T05:00:00Z",
  "updatedAt": "2026-12-07T05:00:00Z",
  "stats": { "downloads": 0, "ratingAvg": 0, "ratingCount": 0 }
}
```

**Naming rules**

- Slugs follow `class-build-purpose-strictness`, lowercase and hyphenated. They are generated from the required fields, so users never type them.
- Display names must be unique per author and cannot reuse another author's filter name.
- Fixed lists (purpose, class, ascendancy, strictness) live in one shared config so the website and app always agree. Update them when Grinding Gear adds classes.

## Filter builder and templates

Users build filters on the website, where all the tools live, and the local app shows and installs the result. Two starting points:

- **Start from a template:** pick a pre-made filter from a trusted source or a community filter, then customize it.
- **Start from scratch:** an empty filter with a guided setup that asks class, purpose and strictness, then suggests sensible starting rules.

**Editing experience**

- A simple mode with plain-language controls: "Show/hide normal items after level X", "Make divine orbs louder", sliders for strictness.
- An advanced mode with a rule list grouped by category (currency, uniques, gear, gems, waystones and so on), drag to reorder, and per-rule color, border, background, text size, sound, beam and minimap icon.
- A raw text view for experts with syntax highlighting and live error markers.
- Live preview beside the editor (see Previews), updated as the user edits.
- Undo and redo, autosave drafts, and a version history the user can roll back to.

**Keeping custom filters current**

A custom filter stores its edits as a layer on top of its base. When the base template updates, the site reapplies the user's edits to the new base automatically and saves a new version. If an edit no longer applies cleanly, the filter is flagged and the owner sees exactly which rules need attention.

## Validation, duplicate detection and diffs

Every filter passes the same checks once, when it is saved. Nothing is rescanned on page views or downloads.

**Save pipeline**

1. **Required fields:** name, description (minimum length), purpose, class, strictness, game version, and the template it started from (or "from scratch"). The save button stays disabled with clear hints until these are filled.
2. **Syntax check:** parse the filter with a shared parser. Reject unknown keywords, bad values, broken colors, and conditions that do not exist in PoE2. Show the exact line and a plain explanation.
3. **Safety limits:** maximum file size, maximum rule count, allowed sound file types and sizes, and a scan for anything that is not filter syntax.
4. **Normalize:** strip comments and whitespace, sort conditions inside each rule, so cosmetic changes do not count as differences. Keep the order of rules, because the game applies the first rule that matches, so moving a rule is a real change.
5. **Fingerprint:** hash the whole normalized filter (`contentHash`) and each rule block (`blockHashes`).
6. **Duplicate check:** compare against the base filter and an index of existing hashes in D1. An exact match with any filter is rejected with a link to the existing one. A filter must change at least one rule versus its base.
7. **Diff summary:** compare blocks with the base and write a plain-language list of changes into `diffSummary`, such as "Exalted Orb sound changed" or "Normal items hidden after level 20". The website and app both show this list.
8. **Publish:** write the files to R2, update D1 and the community index.

**Near-duplicates:** if a new filter differs from an existing community filter by only one or two blocks, show the user the similar filter first and suggest they rate or fork it. Allow publishing after they confirm the difference is intentional.

**Tests on this pipeline:** a fixture set of real filters (the base filter variants plus broken examples) runs locally, and each check has a time budget so a save stays well under a second of Worker CPU.

## Previews: visuals and sounds

Presentation is the most important part of the product. Players must see and hear exactly how a filter looks in game before they download it.

- **Item labels drawn in the browser** with the filter's real text color, border, background, font size and opacity, matching the in-game look as closely as possible.
- **Effects:** light beams with their colors, minimap icons with shape, color and size, and play effects.
- **Sounds:** click any label to hear its alert. Support the game's built-in alert sounds and approved custom sounds, with a volume slider. Custom sound files play from the local filter folder, so the app downloads them beside the filter. Confirm whether filters synced to an account can use custom sounds before relying on them there.
- **Backgrounds:** switch between several in-game style scenes, such as a dark cave, a bright desert, a snowy area and a busy fight with lots of loot. Checks that labels stay readable everywhere.
- **Loot simulation:** a "drop" button that scatters a realistic mix of items for a chosen area level, so players see what shows, what hides and what stands out.
- **Compare mode:** two filters side by side, or a filter against its base, with changed rules highlighted.
- **Item search:** type an item name and see which rule catches it and how it looks.

The same preview component runs on filter pages, in the builder and in the local app, so a filter looks identical everywhere. Build it as one shared UI package.

## Community, sharing and tier lists

Every filter a user publishes is public, and there is no private publish option. Drafts stay private while they are being edited. Unchanged default filters are not re-shared, because the original source is already listed. Only filters with real changes appear as community filters.

**Discovery**

- Browse and filter by class, ascendancy, build tags, purpose (leveling, mapping, endgame, specific farming), strictness and game version.
- Search by name, author or item ("filters that highlight waystones tier 15+").
- Filter pages show the preview, the diff summary versus the base, author, base credit, version history, downloads and ratings.
- One-click actions: download, add to the local app, fork and customize, rate, report.

**Tier lists and charts**

- Top 10 overall, top 10 per class, per ascendancy, per purpose, and "trending this week".
- Ranking uses a weighted score: recent downloads plus ratings, with a minimum number of ratings so a single 5-star vote cannot top a chart. A download counts once per user or IP per filter per day, so counts cannot be inflated.
- Scores are recalculated by a scheduled job about every hour and cached, never computed per visit.

**Ratings and trust**

- One rating per signed-in user per filter. Ratings can be changed.
- At launch, sign-in uses a standard provider such as an email magic link, Discord or GitHub. Add "Sign in with Path of Exile" once Grinding Gear Games approves API access, since it also reduces fake accounts.
- Report button for broken, copied or abusive filters, with an admin review queue.
- Author profiles list their filters, total downloads and followers.

## Storage and delivery on Cloudflare

Filters live on Cloudflare, not GitHub. GitHub has API rate limits and is not built for user uploads, so it is used only for code and app releases.

| Need | Service | Why |
| --- | --- | --- |
| Filter files and manifests | R2 | Cheap storage, no download fees, first 10 GB free |
| Users, ratings, downloads, hash index, tier lists | D1 | SQL queries for charts and search |
| Website and API | Workers (with static assets) | One platform, scales automatically |
| Imports, rebases, tier list jobs | Cron Triggers and Queues | Background work kept off user requests |
| Hot reads (community index, top lists) | Cache API or KV | Served from the edge without hitting D1 |

**How the app gets new filters quickly**

- Each publish adds a small entry (filter id, version, hash) to a changes feed split into small files, such as `index/changes/{hour}.json`, and updates that filter's `latest.json`.
- The app polls the changes feed every 5 to 15 minutes with an ETag, reads only entries newer than its last check, and downloads only filters the user has installed or follows. A single giant index file would not scale to a million filters.
- Browsing the full catalog in the app goes through the same paged, cached API as the website.
- New community filters reach the app within minutes, well under the 24-hour limit.

**Rough monthly cost at 1 million users (estimates, not quotes)**

- Store and download only: about $10 to $20.
- With future account sync once a day: about $50 to $70 more.
- With account sync every 4 hours: about $200 to $300 more.

Add usage alerts in the Cloudflare dashboard so costs never surprise the owner.

## Local app

The existing desktop app (Windows, Linux and Mac) becomes the player's hub for keeping filters current on their PC.

**Filters**

- Pull from every source in one place: trusted templates (the base filter and others) and community filters from poe2filters.com.
- Browse, search and preview community filters with the same preview component as the website.
- Install chosen filters into the PoE2 filter folder and keep them updated automatically in the background.
- Show each filter's diff summary and changelog so users see what changed before or after an update.
- Detect filters the user edited locally. Never overwrite them silently. Offer to keep, update or upload them to the website.

**App auto-update**

- On launch and every few hours, check the latest GitHub Release for the repo.
- If a newer version exists, show a clean in-app prompt with the version number and release notes, and "Update now" and "Later" buttons.
- "Update now" downloads and installs the new version, then restarts the app. Use the update tooling that fits the app's framework (for example Velopack, electron-updater or the Tauri updater), with signed releases.
- Updates never touch the user's local filters or settings. Store user data outside the install folder and back it up before each update.

**Quality**

- Works offline with the last downloaded filters.
- Clear status: last check time, which filters updated, any errors in plain words.
- Small and fast, with an optional start-with-system tray mode and low CPU use while idle.

## Account sync roadmap and website wording

Syncing filters straight to players' Path of Exile accounts is a planned feature, not part of the first release. It needs Grinding Gear Games to approve the app for their official API, and the cost has to be confirmed first.

**Until then**

- Remove or rewrite any wording that suggests paid plans, Patreon tiers or account sync is live today.
- Show account sync as "Coming soon" with a short honest note, for example:

> **Account sync is coming.** We're working with Grinding Gear Games' official API rules to let you sync filters straight to your Path of Exile account, including on console. Our goal is to offer it free for everyone. Until then, download filters here or keep them updated with the POE2 Filters app.

- Add an "About" page: built and run by one player for the community, free, open to contributors, not affiliated with or endorsed by Grinding Gear Games.

**When sync is built**

- Use only the official OAuth flow and the item filter permission. Request the smallest scopes needed.
- Update the same filters in the user's account rather than creating new ones each time.
- Queue sync jobs, respect rate limits with backoff, and spread jobs over time instead of syncing everyone at once.
- Only sync when a filter actually changed.
- Let users see sync status, pause it and disconnect their account at any time.

## Competitor research workstream

Competitor research is the first overnight task and continues alongside the build. Claude Code studies FilterBlade and PoE2filter.com until it understands every screen, control and flow, then uses those findings to make each POE2 Filters feature better than both. `Findings go in docs/competitor-research/, with screenshots saved as reference`s.

| Site | Known strengths | Study in detail |
| --- | --- | --- |
| [FilterBlade](https://www.filterblade.xyz) | base-tuned customizer, sign in with PoE and sync to account | Item preview look, sound picker, strictness controls, style presets, how rules are grouped |
| [PoE2filter.com](https://poe2filter.com) | Custom filter generator, uploads filters to the PoE account | Generator flow, how templates are chosen, preview and layout |
| [Official item filter ladder](https://www.pathofexile.com/item-filter/ladder/follow) | Follow a filter and the game keeps it updated | Ranking, follower counts, how authors publish versions |

**What to capture for each**

- How a new player gets a filter, step by step, and how long it takes.
- How filters are previewed: labels, sounds, beams, minimap icons, backgrounds.
- Every customization option, and which are hard to find.
- What is free and what is behind Patreon or other payment.
- Leveling, class and build specific filters: what exists and how it is organized.
- Common complaints on Reddit and forums.

**Output:** a short "take, improve, avoid" list per site, then update the Builder, Previews and Community sections of this spec with the decisions.

### Tools

- **Browser automation:** use Playwright locally to open each site, click through every tab, open every panel and dialog, and capture screenshots and network activity (HAR files).
- **REA (Reverse Engineer Anything):** install it with `npx rea-agents@latest setup` from a trusted folder outside the project, then restart Claude Code. Use its browser and JavaScript workflows on the public pages to understand how features work, for example how the loot preview draws labels and beams, how sounds play, and how settings turn into filter text. See [rea.tools](https://rea.tools/) and [github.com/morluto/rea](https://github.com/morluto/rea).
- REA is for understanding behavior only. Rebuild every idea in our own code. Never copy their code, images, sounds or fonts, never bypass logins, paywalls or protections, and keep request rates low.

### Procedure

1. Map every page, tab, panel, dialog and setting on both sites, including hover tooltips and right-click menus.
2. Take a screenshot of every screen and state, named `site_area_state.png` (for example `filterblade_customize_sound-picker.png`), saved in `docs/competitor-research/screenshots/{site}/`.
3. Record the network calls and front-end stack each site uses, in `docs/competitor-research/{site}-tech.md`.
4. For each feature, write what it does, how it works, what is great, what is confusing, and how POE2 Filters will do it better, in `docs/competitor-research/{site}-features.md`.
5. Write a combined `take-improve-avoid.md` and update the Builder, Previews, Community and Local app sections of this spec with the decisions.
6. Repeat a quick check at the end of the night to confirm nothing was missed, and note anything still unknown in the progress log.

### Exhaustive interaction checklist

Click and try every control, not just the main screens. Work through this list on both sites and tick each item in `docs/competitor-research/{site}-coverage.md`, with a screenshot path and a one-line note per item. Use REA and any other tool needed to understand what each action does behind the scenes.

**Navigation and layout**

- [ ] Every top-level tab, sidebar item, footer link, menu and sub-menu
- [ ] Global search (type queries, try keyboard shortcuts such as Ctrl+K)
- [ ] Game switch (PoE1 and PoE2), language or region options, light and dark modes if any
- [ ] Window sizes: desktop, laptop, tablet and phone widths (screenshot each)
- [ ] Help, FAQ, guides, changelog, About and Discord links

**Getting started and presets**

- [ ] Every onboarding card, wizard and "where to start" prompt
- [ ] Every class, ascendancy and weapon or armor choice in build auto-adjust, for both Campaign and Endgame
- [ ] Every strictness level and game-stage preset (Campaign, Interludes, maps, endgame tiers)
- [ ] Game modes: softcore, hardcore, SSF, Ruthless, league and standard
- [ ] Default color schemes and style presets

**Rule and tier editing**

- [ ] Open every category and every tier row
- [ ] Show and hide toggles, drag items between tiers, add and remove base types, autocomplete behavior
- [ ] Every extra condition (stack size, item level, area level, rarity, sockets, quality, corrupted and others)
- [ ] Add, reorder, duplicate and delete custom rules
- [ ] Reset per rule, per category and the whole filter
- [ ] Undo and redo, and what happens on page reload (local saving)

**Style, sound and effects**

- [ ] Text, border and background color pickers, opacity and on and off toggles
- [ ] Font size slider, its minimum and maximum, and how it renders
- [ ] Copy, paste and reset style between rules
- [ ] Every alert sound, sound mode (normal, positional, custom), volume and "keep drop sound" option. Play each and note how audio is loaded
- [ ] Community and streamer sound packs, and custom sound upload or management
- [ ] Every beam color and the temporary-beam option
- [ ] Every minimap icon size, color and shape
- [ ] Themes and global one-click edits, and how many rules each change affects

**Preview and simulation**

- [ ] Generate loot at several area levels and amounts, with and without identified items
- [ ] Paste an item copied from the game (use sample item text from public docs), design an item by hand, and clear the item library
- [ ] Every background and preview option (always show beams, sound on hover, label glow, item level as area level)
- [ ] Hover, click and right-click items to see tooltips, the matched rule and inline editing
- [ ] How hidden items are shown and how beams and icons are drawn

**Community and modules**

- [ ] Every modules tab (official, public, my own, loaded), every tag filter, search by name and author, sorting and paging
- [ ] Open and preview modules, add and remove them, and see how stacking several modules works
- [ ] What each module card shows (author, views, changes, dates, description)

**Advanced, import and export**

- [ ] Review changes, filter structure, test local filter and any developer tools
- [ ] Import options (new, inherit, follow, paste text, upload file)
- [ ] Live filter output panel: copy, dock positions, and how fast it updates
- [ ] Export wizard steps, verification checks, "continue without saving" and file download
- [ ] Settings pages and every option in them

**Behind the scenes (with REA and browser tools)**

- [ ] Front-end framework, bundles, fonts and asset hosting
- [ ] Every network call triggered by each action, saved as HAR files
- [ ] How settings are turned into filter text, and how the filter is versioned and updated
- [ ] Local storage, cookies and caching used to keep user work
- [ ] Performance: load time, bundle size, responsiveness while editing
- [ ] Accessibility: keyboard use, focus, contrast and screen reader labels

### Downloads and files

- Claude Code may download anything the research needs, such as exported filter files, sample filters, public sound previews or REA itself. Save every download under `C:\Users\Eldin\Downloads\poe2filters-research\`, in one subfolder per site.
- Compare downloaded filter files from each site against each other and against the base's base to learn how they structure and comment their output.
- Downloaded files are for study only and never go into the repo or the product.

### Fully automated, blockers for the morning

- The owner is not at the computer overnight, so everything must run without anyone's help. Use scripted Playwright sessions, REA and command-line tools rather than anything that waits for a click or a prompt.
- If something needs a person, such as a login, a CAPTCHA, a paid account, an install that asks for approval or a site that blocks automation, skip it. Never enter passwords or bypass protections.
- Record each skipped item in `docs/competitor-research/blockers.md` with what was tried, why it stopped, and exactly what the owner needs to do in the morning. Then move on to the next item.

### Initial findings (checked 7 December 2026)

**FilterBlade** ([filterblade.xyz](https://www.filterblade.xyz))

- **Layout:** left sidebar with Start, Overview, Customize, Simulate, Themes, Advanced and Export, plus a PoE1/PoE2 switch, a global search (Ctrl+K) and "Login with PoE". Ads and a Patreon prompt sit in the side column.
- **Start page:** quick cards for Auto-Adjust for build, Strictness, Customize, Game mode, User-created modules, Default colors and Export.
- **Auto-adjust for build:** separate Campaign and Endgame setups. Campaign asks for the class, then pre-selects matching weapon types, armor types and which vendor rares and magics to show per act.
- **Customize:** categories such as Currency, Gems, Uniques, Waystones and Campaign gear. Each opens tier rows (S to E) with a show or hide checkbox and a live label preview. Items can be dragged between tiers, removed, or added by base type, and extra conditions like stack size can be set.
- **Rule style editor:** text, border and background colors with on and off toggles, font size slider, copy, paste and reset style, beam color with a temporary-beam option, and minimap icon size, color and shape (13 shapes).
- **Sounds:** modes for no sound, normal, positional and custom, with game sounds, numbered alerts, and community and streamer sound packs. There is a volume slider and a toggle to keep the default drop sound.
- **Themes:** named style groups (such as "S-Tier Drop" used by 16 rules), so one change restyles every rule that uses it. There are also global one-click edits.
- **Simulate:** generate random loot for an area level, paste a real item copied from the game, or configure one by hand. Hovering an item shows its class, base, rarity, sound, minimap icon, beam and the exact rule that matched, with a "Find in Customizer" link and inline editing.
- **Overview:** an illustrated guide explaining each loot category with example labels on game backgrounds.
- **Advanced:** My Modules, Review changes (every edit versus the base), Filter Structure and Test Local Filter.
- **Modules:** a community library of shareable modules with Official, Public, My Own and Currently Loaded tabs. Filters include search by name or author, minimum views, and tags such as colors-only, soundpack, leveling, SSF, racing and build-specific. Cards show the author, change count, views, and created and updated dates. There are no ratings and no visual previews in the list.
- **Export:** a three-step wizard (name, export, finish) with a "filter verified" check, saving to the FilterBlade account and syncing to the PoE account when signed in.
- **Tech:** one large minified JavaScript bundle, its backend on AWS API Gateway (eu-central-1), Google Analytics and ad trackers.

**PoE2filter.com** ([poe2filter.com](https://poe2filter.com))

- **Layout:** top tabs for Presets, Rules, Tier Lists, Custom Rules, Cosmetic and Preview, plus Changelog, Settings and "Log in on pathofexile.com".
- **Presets by game stage:** Campaign, Interludes, Progressing Maps, Early, Late and Very Late Endgame, with toggles for league, Hardcore and SSF.
- **Live filter output:** a docked panel shows the generated filter text updating as settings change, with Copy to clipboard, Log in to Sync and Import (new, inherit or follow).
- **Preview:** an item library (hover an item in game, press Ctrl+C, then paste it in) and a design-your-own-item option. A random loot generator takes area level, amount and an include-identified option. There are four backgrounds (woods, desert, jungle, caves), visible light beams, and options for always showing beams, alert sounds on hover and proximity label glow.
- **Tech:** an Angular single-page app on Cloudflare with images on a static subdomain, Cloudflare analytics, and the official in-game font for labels.

### Where POE2 Filters can win

- **Ratings and real previews in the community list.** FilterBlade's module list only shows view counts and text.
- **Tier lists and charts** by class, ascendancy and purpose, which neither site offers.
- **Free automatic updates** for customized filters.
- **One simple flow** that combines FilterBlade's depth with PoE2filter.com's clean, stage-based presets and live output.
- **The desktop app** that keeps every installed filter current.
- **No ads and no Patreon gates.**

## UI and UX standards

The website and app share one design system so they feel like one product.

- **Look:** a dark theme inspired by Path of Exile 2's atmosphere, with clean modern layout and readable type. A light theme is optional.
- **Shared components:** buttons, cards, filter tiles, tags, rating stars, preview panel and toasts come from one shared library used by both the website and the app.
- **Speed:** pages load fast on a normal connection, previews respond instantly while editing, and nothing blocks the screen during background work.
- **States:** every list and page has designed loading, empty and error states. Errors say what happened and what to do next.
- **Responsive:** browsing, previews and downloads work well on phones. The full builder targets desktop.
- **Accessible:** keyboard navigation, visible focus, good contrast, and text labels alongside color so color-blind players can use previews.
- **Onboarding:** a first-visit flow of three questions (class, purpose, strictness) that ends with a recommended filter and a preview.
- **Polish:** smooth, subtle transitions, consistent spacing and icons, and no layout jumps.

### Component library: Untitled UI (free) plus custom PoE2 components

The website and desktop app must look clean, modern and professional while feeling clearly like Path of Exile 2: a premium dark product UI with PoE2 atmosphere, not a fantasy game menu.

- **Base library:** the free, open-source Untitled UI React components (MIT license), from [untitledui.com/react/docs](https://www.untitledui.com/react/docs) and [github.com/untitleduico/react](https://github.com/untitleduico/react). Stack: React, TypeScript, Tailwind CSS v4 and React Aria. Check the official docs for current versions and the CLI setup before installing.
- **Use every free component the project can use** instead of writing our own: buttons, inputs, selects, comboboxes, checkboxes, toggles, sliders, radio groups, tabs, tables, pagination, badges, tags, avatars, dropdown menus, modals, slideouts, tooltips, popovers, toasts, alerts, empty states, loading states, file upload, progress, breadcrumbs, navigation, cards, and marketing sections (hero, features, FAQ, footer) for the homepage and About page.
- **Do not use or copy any Untitled UI PRO components or pages.** Keep the components' built-in accessibility intact when restyling.

**Custom components (built in the same style, folder structure and tokens, so nobody can tell which are custom)**

| Component | Purpose |
| --- | --- |
| ItemLabel | In-game style loot label with exact filter text, border, background, size and opacity |
| LootPreview | Scene with backgrounds, scattered labels, beams, minimap icons, hover and click |
| BeamEffect, MinimapIcon | Every beam color and every icon shape, color and size |
| SoundPicker, SoundPlayButton | Game alert sounds, volume and preview |
| ColorPicker | RGBA filter colors with presets |
| TierEditor | S to E tier rows, drag items between tiers, show and hide |
| RuleBuilder, RuleCard | Conditions, actions, reorder and live preview |
| FilterCard | Preview thumbnail, author, class, purpose, strictness, rating, downloads |
| TierListBoard, charts | Top filters by class, ascendancy and purpose |
| DiffView | Changes versus the base filter in plain language |
| StrictnessSelector, ClassAscendancyPicker, GameStagePicker | Guided setup choices |
| RatingStars, ReportButton | Community ratings and reports |
| UpdatePrompt | Desktop app "new version available" prompt |

Every custom component has loading, empty, disabled and error states, keyboard support and a test.

### PoE2 theme (design tokens)

Every color, font, spacing step, radius, shadow and border lives in one token file (Tailwind theme plus CSS variables). All Untitled UI and custom components are styled only from these tokens, with no hard-coded colors.

- **Mode:** dark by default. Light mode is optional and low priority.
- **Backgrounds:** near-black with a slight warm tint, in layers for page, surface and raised surface. No pure black.
- **Primary accent:** muted PoE2 gold or bronze, used sparingly for primary buttons, focus rings, active tabs and key highlights.
- **Text:** warm off-white or parchment for primary text and muted warm gray for secondary text, meeting WCAG AA contrast at least.
- **Borders:** thin, low-contrast warm dark lines, with subtle gold only for selected or featured items.
- **Status colors:** success, warning, error and info, tuned for the dark warm background.
- **Game colors** only where they carry meaning (rarity, labels, previews), never as general decoration: normal (white), magic (blue), rare (yellow), unique (orange-brown), currency (tan), gem (teal), plus the game's beam and minimap colors.
- **Fonts:** a clean sans-serif such as Inter for body and UI text, and an openly licensed serif or small-caps display font such as Cinzel for page titles and section headings only. Label previews use the closest openly licensed match. Check every font's license.
- **No Grinding Gear Games logos, artwork, screenshots, icons or official fonts** unless their license clearly allows it. Use our own or properly licensed backgrounds and icons.

### Clean and professional rules

- Consistent 8px spacing grid, generous spacing, clear hierarchy and one corner radius.
- Flat surfaces with very subtle depth. No heavy gradients, glows, textures or ornate fantasy borders on general UI. Save the atmosphere for hero areas and the loot preview.
- One primary action per screen, with plain-language labels.
- Short, smooth transitions (150 to 250 ms) that respect reduced-motion settings.
- The website and desktop app share the same components and tokens. If the app is web-based (Electron or Tauri), it uses the shared UI package directly. If not, it recreates the same tokens and look.

### Setup order

1. Create the token file and PoE2 theme.
2. Install the Untitled UI free components and restyle them from the tokens.
3. Build a hidden `/design-system` page showing every component, every state and the color palette, and screenshot it for visual regression tests.
4. Build the custom components on that page before using them in real screens.
5. Review the page against FilterBlade and PoE2filter.com screenshots from the research workstream, and adjust until it looks cleaner and more polished than both.

## Testing, performance and cost guardrails

**Tests**

- Unit tests for the parser, normalizer, hashing, diff summary and manifest schema, using real filter fixtures.
- Integration tests for save, publish, rebase on template update, and the app's update checks.
- End-to-end tests with Playwright for key journeys: onboarding, build from template, preview, publish, download, rate, and app install of a community filter.
- Visual regression tests for the preview component on each background, so labels never silently change look.
- Run all tests and validation locally before every commit. GitHub Actions stays off for now (see the overnight rules).

**Performance and load**

- Validation runs once per save, inside a time budget. Downloads and page views only read files and cached data.
- Rate limit uploads, ratings and API calls per user and per IP.
- Cache filter pages, top lists and the community index at the edge.
- Load test the download path and the community index with simulated traffic before launch.

**Cost guardrails**

- Cloudflare usage alerts and a monthly budget the owner sets.
- Clean up abandoned drafts and very old unused versions on a schedule.
- A simple admin dashboard: storage used, requests, Worker CPU, error rate, top filters.

**Security**

- Treat every uploaded filter and sound file as untrusted. Validate type and size, and never execute anything from an upload.
- Store secrets only in Cloudflare secrets. Never commit keys.
- Ask for the smallest possible permissions when users sign in with their PoE account.

## Build phases and definition of done

Build in this order. Finish and re-check the whole picture at the end of each phase before starting the next.

1. **Foundation:** audit existing code, competitor research, shared manifest schema, parser and naming config, PoE2 theme tokens, Untitled UI free components and the /design-system page.
2. **Sources and storage:** admin panel, source import jobs, R2 and D1 setup, template pages with previews.
3. **Previews:** the shared preview component with backgrounds, sounds, beams, minimap icons, loot simulation and compare mode.
4. **Builder:** simple, advanced and raw modes, drafts, version history, rebase on template updates.
5. **Validation and publishing:** the full save pipeline, duplicate checks and diff summaries.
6. **Community:** browsing, search, ratings, reports, author profiles, tier lists and charts.
7. **Local app:** community filters in the app, fast index polling, local edit detection, GitHub auto-update with the in-app prompt.
8. **Launch polish:** onboarding, "Coming soon" account sync wording, About page, load tests, cost alerts.
9. **Later:** account sync once Grinding Gear Games approves API access and costs are confirmed.

**A feature is done when**

- [ ] It fits the rest of the project, with no duplicated logic or clashing UI
- [ ] It works end to end for a real player, on the website and in the app where relevant
- [ ] Loading, empty and error states are designed
- [ ] Tests and validation pass locally, including visual tests for any preview change
- [ ] It stays inside the performance and cost guardrails
- [ ] Docs, changelog and this spec are updated
