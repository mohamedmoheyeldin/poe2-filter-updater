Put these files in `docs/` inside the poe2-filter-updater repo first: CLOUD_SYNC_SPEC.md, CLOUDFLARE_SETUP.md, GGG_COMMUNICATION.md, YOUR_STEPS.md. Then open Claude Code in the repo and paste everything below the line.

---

You're extending my existing PoE2 filter updater app with a free cloud sync service. Read all four files in `docs/` completely before doing anything: CLOUD_SYNC_SPEC.md (the source of truth), CLOUDFLARE_SETUP.md, GGG_COMMUNICATION.md and YOUR_STEPS.md.

**Summary**
- The app already downloads the original NeverSink PoE2 filters (NeverSinkDev/NeverSink-Filter-for-PoE2) when they update and copies them locally. It runs on Windows, macOS and Linux. Keep that working exactly as it does now.
- New: users pick which filters they want (Local and/or Cloud, built dynamically from the repo). A single Cloudflare Worker (website + API + cron + queue + D1 + R2) holds their GGG OAuth tokens as a confidential client and keeps the chosen filters updated on their Path of Exile account whenever NeverSink releases a new version, even when their PC is off.
- Cloud sync must always update the same filters by ID (adopt same-name filters first), never create duplicates, never make filters public, and never call GGG unless there's real work.
- The desktop app never talks to GGG and contains no GGG credentials. It talks only to our Worker API using a device token stored in the OS keychain.
- Console players with no PC app use the website for the same features.
- GGG app registration is currently paused, so we have no client ID or secret. Build and test everything against a mock GGG server and a mock GitHub server. Real credentials get dropped into config and secrets later.

**How to work**
1. Explore the existing repo first: language, structure, config format, per-OS scheduler/service setup, logging and installed-file tracking. Give me a short summary, plus a plan mapping spec §12 phases onto this codebase, with the new `cloud/` folder laid out as in spec §4. List any decisions you need from me (product name, domain, anything ambiguous). **Wait for my OK.**
2. Build phase by phase. Commit after each phase with a clear message, and tell me briefly what's done and what's next.
3. Cloud: TypeScript Cloudflare Worker with static assets, D1, R2, Queues and cron triggers, following CLOUDFLARE_SETUP.md. Check wrangler config keys and limits against current Cloudflare docs, since they change. Tests use vitest with the Workers pool, plus the mocks.
4. Write tests for every reconcile branch, the throttle/429 backoff, token refresh/expiry, the OAuth state/PKCE and desktop loopback flows, and the "no secrets in logs/DB plaintext/desktop binary" checks. Make the spec §13 acceptance criteria pass against the mocks.
5. Desktop: add the filter picker (Local/Cloud), the connect flow, keychain storage, settings (auto-update toggle, Sync now, status, reconnect, disconnect) and expiry notifications on all three OSes, without breaking existing behavior.
6. Website: landing, dashboard, privacy and terms pages as in spec §7. Clean, dark, mobile-friendly, no third-party scripts, with the GGG third-party notice and NeverSink credit.
7. Set up GitHub Actions: tests → deploy staging on main; deploy prod on a `cloud-v*` tag. Use wrangler to create resources when I say I'm ready and I've run `wrangler login`. Never ask me to paste secrets into chat. Tell me the exact `wrangler secret put` commands to run myself.
8. Update the README (features, setup, connecting an account, the 90-day reconnect, third-party notice, credits) and `cloud/README.md` (deploy steps).

**Hard rules:** follow spec §2 and §11 at all times. If something in the spec conflicts with the codebase or current Cloudflare/GGG docs, or a decision is really mine to make, stop and ask me.
