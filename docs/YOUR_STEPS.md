# Your Steps, In Order (Mohamed)

> **Secrets:** every secret (app update signing, Cloudflare, GGG), where it lives and the exact
> command to set it is in [SECRETS.md](SECRETS.md). Pending right now: the two app-signing secrets
> (needed before releasing v0.2.0).

Claude Code does the coding. These are the things only you can do.

## Now
1. **Pick the product name** (`<AppName>`) and the **domain**: a subdomain of a domain on Cloudflare DNS, or a new domain from Cloudflare Registrar. The domain goes into the GGG application, so lock it in first.
2. **Create a Cloudflare account** (free) and add the domain to it.
3. **Create a GitHub fine-grained token** (read-only, public repos) for the NeverSink release checks.
4. On your PC: install Node.js LTS, then run `npx wrangler login` once.
5. Put the 4 docs in `C:\Projects\poe2-filter-updater\docs\`, open Claude Code in that folder, and paste `CLAUDE_CODE_PROMPT.md`.
6. Approve Claude Code's plan, and let it build phases 1–7 against the mocks.

## When the website is live on staging
7. Generate the two keys and paste the secrets (`TOKEN_KEY_V1`, `SESSION_PEPPER`, `GITHUB_TOKEN`). The commands are in CLOUDFLARE_SETUP.md §5.
8. Review `/privacy` and `/terms` and adjust the wording if you like.
9. **Apply to GGG** using GGG_COMMUNICATION.md §3. Registration is paused as of Dec 6, 2026, so send it now anyway, and keep checking the developer page.

## When GGG approves
10. Paste `GGG_CLIENT_ID` (config) and `GGG_CLIENT_SECRET` (secret) into staging, connect your own PoE account, and tell Claude Code to run the real-account tests.
11. Deploy prod, test with a couple of friends (including one console player), then announce.
12. Before a few thousand users, email GGG with real numbers and ask for higher limits.

## Things to decide (Claude Code will ask)
- Product name + domain
- Default filter cap until it's measured (spec default: 10)
- Whether the website should support the same features as the app for console-only players (spec: yes)
