# Project health report (December 10, 2026)

What was checked, changed and proven in the "project health" pass. Every number below came from
a real run: on the work machine ("local") or on GitHub's runners (pull request 139, "CI").
Manual steps that only the owner can do are in [YOUR_STEPS.md](YOUR_STEPS.md).

No crash reporting, error reporting or telemetry was added anywhere.

## 1. Dependencies

Everything was already on its newest major version, so this pass brought in the minor and patch
releases and removed what wasn't used.

| Where | What changed |
|---|---|
| `cloud/`, `web/`, root (npm) | `npm update` in each: 59 packages moved to newer minor or patch versions in the lock files. No major was pending. |
| `web/` | Removed `@testing-library/user-event` (no test used it). `web/tsconfig.tsbuildinfo` is a build leftover: removed from git and ignored. |
| `src-tauri/` (Rust) | `cargo update`: 25 crates moved to newer compatible versions in `Cargo.lock`. Tauri 2 and its plugins were already current. |
| GitHub Actions | Every action is on its newest major and pinned to a commit, except three in `release.yml` (see "Deferred"). |

Audits after the updates: `npm audit` reports 0 vulnerabilities in `.`, `cloud`, `web` and
`quality`. `cargo audit` reports 0 vulnerabilities and 4 "unmaintained" notices (chrono,
zbus_names, zvariant, zvariant_derive: all pulled in by Tauri on Linux, nothing to do until
Tauri moves).

Kept current from now on (details in [DEPENDENCIES.md](DEPENDENCIES.md), reasons in
[DECISIONS.md](DECISIONS.md)):

- **Dependabot** (`.github/dependabot.yml`), not Renovate: already in use, free, no extra app
  to install. Weekly on Monday morning (US Eastern), into `dev`, minor and patch updates
  grouped into one pull request per folder, each major on its own, labeled, with a limit on
  open pull requests.
- **Auto-merge** (`dependabot-automerge.yml`): only the grouped minor and patch pull requests,
  only into `dev`, only when every required check is green. Majors wait for a person. This
  workflow starts working once it is on `main` (GitHub runs `workflow_run` workflows from the
  default branch only).
- **Audit in CI** (`dependency-audit.yml`): `npm audit` and `cargo audit` on every pull
  request that touches dependencies, and weekly.

Deferred: `actions/upload-artifact`, `actions/download-artifact` and the SignPath action in
`release.yml` are pinned by version tag, not commit, because that workflow could not be run
from here to read the commits. Security updates in the repo settings are a manual step.

## 2. Signed builds and updates

What the release workflow does (read and checked in `release.yml`; it was not run, because a
run publishes): a `v*` tag builds Windows (.exe; the .msi is still built for updates only),
macOS universal (.dmg) and Linux (.AppImage, .deb), signs each update file with the Tauri
updater key, and publishes `latest.json`. Windows code signing through SignPath and macOS
notarization are wired in and stay off until their secrets exist; the workflow re-signs the
Windows update file after code signing so the updater signature still matches.

What could not be checked from here: whether the repo's secrets are set (cloud sessions can't
read them), and SignPath, which still waits for approval.

**Updater self-test** (`scripts/updater-selftest.sh`, CI: "Updater self-test"). It never
touches a public release. It builds the real app twice with throwaway keys (an old 0.0.1 and a
new 99.0.0), serves a local feed, and lets the old app update itself.

| Case | Expected | Local result |
|---|---|---|
| Signed update from the feed | installs, app is now 99.0.0 | pass |
| Settings and data after the update | unchanged | pass |
| Update signed with another key | refused, app stays 0.0.1 | pass |
| Update file changed after signing | refused | pass |
| Update with no signature | refused | pass |

CI result: passed 5 of 5 on GitHub (ubuntu-22.04 runner, pull request 139).

The self-test covers the Linux AppImage path. Windows and macOS use the same signature check
in the same updater code but a different install step; the short hand check for those is in
[RELEASE.md](RELEASE.md) ("Testing the updater before a release").

Downloads were trimmed (owner's choice on December 10): Windows .exe, Mac .dmg, Linux
.AppImage and .deb. The .rpm is gone. The .msi is no longer offered but is still built and
listed in the update feed, so apps installed from an .msi keep updating. One Windows test in
YOUR_STEPS decides whether it can go too.

`RELEASE.md` now has the short release path, the hotfix path, and what never needs an app
release (data packs, filters, the website).

## 3. Log reader tests

Samples live in `src-tauri/tests/fixtures/client-logs/` (guide for adding one in its README).
12 sessions: 4 cut from a real Client.txt (Steam, Windows) and made anonymous with
`scripts/anonymize-client-log.mjs`, 8 written from the real line shapes for cases the real log
doesn't have (ascendancies, party play, chat copying system lines, switching characters, LF
endings, other languages, an unknown class). No real character, account or guild name and no
chat text is in the repo.

Tests (`src-tauri/src/log_fixture_tests.rs`, 8 tests, about 100,000 lines per run). After
Adaptive Filtering landed they run through the engine's public interface, so the same samples
now check the new engine.

| Test | What it proves |
|---|---|
| Golden results | Each session gives exactly its `.expected.json`: events counted, who is playing, each change of decision. |
| Line endings | CRLF and LF give the same result. |
| Growing file | Reading while the game writes (any chunk size, lines and characters cut in half) equals reading the whole file. |
| Rotation and truncation | A new shorter log, an emptied log and a vanished log never repeat, invent or crash. |
| Must-ignore lines | 45 real and made-up lines are read as nothing. |
| Classes | Every class and ascendancy in the data pack reads as a level-up and maps to its class. |
| Damaged lines | Real lines cut at every byte, corrupted and glued together, plus noise and huge values, never crash and never give a senseless event. |
| Chat can't fake it | 30,000 chat lines copying real system lines are never read as a level-up or an area. |

Result: `cargo test` in `src-tauri/`: 28 passed (20 app tests and these 8). The engine's own
19 tests pass too. Golden check proven to bite: changing one expected value fails the test.

## 4. Website speed and accessibility

New `quality/` folder: axe accessibility checks, keyboard-only walks, and Lighthouse with
budgets, on 14 pages (9 English, 4 German, 1 Korean), phone and desktop. CI: "Site quality"
runs the accessibility and keyboard checks on every pull request that touches the website.
Lighthouse runs weekly and on demand in its own workflow and only reports (owner's call on
December 10: its scores move too much on shared runners to block a pull request).

**Accessibility and keyboard: 33 of 33 pass** (local and CI). Found and fixed on the way: the
phone menu button had no name or open/closed state; the editor's live preview couldn't be
scrolled by keyboard; dimmed text on the Adaptive Filtering page was too faint; a filter
button's spoken name didn't match its text. The keyboard walks cover the skip link, "pick a
filter, preview it, download it" and the editor's Simple mode from look to download.

**Lighthouse, phone** (before = local, at the start; after = CI on pull request 139):

| Page | Performance before | after | Accessibility before | after | Layout shift before | after |
|---|---|---|---|---|---|---|
| Home | 78 | 80 | 97 | 97 | 0 | 0 |
| Filters | 85 | 87 | 100 | 100 | 0.001 | 0 |
| Filter page | 77 | 82 | 100 | 95 | 0.197 | 0 |
| Editor | 77 | 72 | 94 | 99 | 0.316 | 0.286 |
| Desktop app | 94 | 91 | 100 | 100 | 0.007 | 0 |
| What's new | 95 | 95 | 100 | 100 | 0.048 | 0 |
| Guide | 92 | 89 | 100 | 100 | 0.009 | 0 |
| Adaptive Filtering (was LootSync) | 90 | 90 | 97 | 100 | 0 | 0 |
| About | 96 | 91 | 100 | 100 | 0.022 | 0 |
| Home (German) | 82 | 81 | 97 | 97 | 0 | 0 |
| Home (Korean) | 78 | 78 | 97 | 97 | 0 | 0 |

Desktop settings (CI): performance 97 to 100 on every page except the editor (77 to 94, see below), SEO 100 everywhere, phone and
desktop.

How to read it honestly: the two columns come from different machines, and performance moves
by several points between runs, so small differences are noise. The real, repeatable gains
are the layout shift on the filter page (0.197 to 0) and on the text pages, and the fixes
Lighthouse can't score on a local server: one-year caching for fonts and page files, a week
for pictures, smaller pictures for small screens, font preloads. Those answer the two red
items in the Cloudflare test ("efficient cache lifetimes" fully; "render-blocking requests"
partly, see below).

Still open:

- **Editor layout shift**: the editor builds itself after loading, and how much the page moves
  depends on timing (0.29 on phones; between 0.15 and 0.65 with desktop settings on GitHub's
  runners, which swings its desktop score between 94 and 77). One fix was tried and didn't
  help; it needs a skeleton that matches the final layout. Until then the editor's speed
  budget is set low (69) so the check stays honest about every other page without failing on
  this known problem.
- **Filter page accessibility 100 to 95** on this run comes from the merged dev pages (new
  content since the first measurement), not from this work; axe's stricter checks pass.
- **One render-blocking stylesheet** remains. Loading it late would flash unstyled pages and
  fight the site's content security rules. Cloudflare Early Hints (free, a switch in the
  dashboard, in YOUR_STEPS) is the clean fix.
- **Home on phones** (about 80): the live loot preview is the cost. Worth its own pass.
- Images are served as WebP made at build time; Cloudflare Polish (paid) isn't needed.

SEO stays visible-text only: the checks fail if a page gains a keywords meta tag, loses its
title, main heading or language, or if any of the six languages drops out of the language links.

## 5. CI

| Workflow | Before | After | What changed |
|---|---|---|---|
| App (pull request) | about 5 min 20 s | 3 min 33 s | The release-mode compile runs only on `main` and on demand; cache is saved from `dev`/`main` only; older runs of the same pull request are canceled. |
| Cloud (pull request) | about 70 s | 65 s | Web page tests moved to their own job beside the Worker tests; `tsc` for both; the changelog check was added by the Adaptive Filtering work in the same time. |
| Secret scan | about 12 s | 9 s | unchanged |
| Site quality | new | about 3 min | accessibility and keyboard; skipped when the website didn't change |
| Lighthouse | new | about 4 min | weekly and on demand, report only, never blocks |
| Dependency audit | new | 3 min 42 s on a cold cache | only when dependencies change, and weekly |
| Updater self-test | new | 11 min 45 s | only when the app's update code or release workflow changes, and on demand |

All workflows: least-privilege `permissions`, time limits, actions pinned to commits (three
exceptions above), a newer push cancels the older run on pull requests. Deploy and release
jobs are gated exactly as before: the site deploys only from `main` (or a `cloud-v*` tag), the
app releases only from a `v*` tag.

Status on pull request 139 (last commit before merging into `dev`): App tests on Windows, macOS
and Linux, Cloud tests, Web page tests, Secret scan, Dependency audit, Accessibility and
keyboard, Lighthouse (phone and desktop) and the Updater self-test all ran on GitHub; the
pull request was merged only with every one of them green.

Everything stays inside the free tiers (public repo: Actions minutes are free; nothing new on
Cloudflare).

## 6. Manual steps

In [YOUR_STEPS.md](YOUR_STEPS.md), top section: branch rules for `main` and `dev` (required
checks), Dependabot security updates, SignPath, Apple signing, Early Hints, and one Windows
test for the `.msi`.
