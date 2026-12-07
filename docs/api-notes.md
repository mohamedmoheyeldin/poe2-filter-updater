# GGG API notes (fill in during real-account testing)

Spec §10 lists what isn't documented. Until GGG approves the application, the cloud service uses
safe defaults and a mock GGG in tests. Record real behavior here, then adjust config.

| Question | Default used now | Measured | Date |
|---|---|---|---|
| Max item filters per PoE2 account | 10 (`ACCOUNT_FILTER_CAP_DEFAULT`) | | |
| Max filter size (bytes) | not enforced (NeverSink filters are ~250 KB) | | |
| `filter_name` max length / allowed characters | 64 printable ASCII | | |
| What `202` means in practice, and how long until it's processed | treated as success, re-checked next sync | | |
| Rate-limit rules for `/item-filter` (confidential client) | min 1.5 s gap, `max_concurrency` 1 | | |
| Rate-limit rules for `/oauth/token` | same throttle | | |
| `X-Rate-Limit-Policy` names seen | | | |

## What GGG's developer docs say (checked 2026-12-06)

Source: <https://www.pathofexile.com/developer/docs> (overview, authorization, API reference).

| Topic | Docs say | This project |
|---|---|---|
| Registration | "currently unable to process new applications" | Built against a mock GGG until it reopens |
| Client type | Websites should use a **confidential** client; desktop executables must use a **public** client | Cloud service = confidential client. The desktop app never talks to GGG (no OAuth, no credentials in the binary) |
| Redirect URI | Confidential: HTTPS on a domain you control, no IPs or localhost | `https://<domain>/oauth/callback`; needs a real domain before registering |
| PKCE | S256, verifier from 32+ random bytes, base64url | S256, 48-byte verifier |
| Auth code lifetime | 30 seconds | Exchanged immediately in the callback |
| Token lifetimes (confidential) | Access 28 days (sample shows 30), refresh 90 days | Uses `expires_in` from each response; reconnect at most every 90 days |
| Refresh | New refresh token inherits the old one's expiry; can't be extended | `refresh_expires_at` kept from first sign-in |
| Token storage | Refresh tokens only server-side, stored securely; never share access tokens | AES-GCM sealed in D1; never sent to the browser or app |
| Scopes | `account:profile`, `account:item_filter` (also `oauth:revoke` exists) | `account:profile account:item_filter` |
| Item filter API | `GET /item-filter`, `POST /item-filter`, `POST /item-filter/<id>` (partial update), `?validate=true`, realm `poe2`, type `Normal`, `public` defaults false and can't be undone | Same; `public` is always `false` and never sent on updates |
| 202 | "accepted but may not be processed yet"; body has error code 0 | Treated as success, checked on the next sync |
| Errors | Branch on `error.code`, not the message; OAuth endpoints use RFC errors | Same |
| Too many 4xx | Apps with many 401/403/429s in a short time get restricted | 401 stops the account (`needs_reconnect`), 404 retries once, no retry on 400 |
| Rate limits | Dynamic; parse `X-Rate-Limit-*` and `Retry-After` | One global throttle follows the headers and backs off |
| User-Agent | `OAuth {clientId}/{version} (contact: {contact})` | Same |
| Third-Party Notice | "This product isn't affiliated with or endorsed by Grinding Gear Games in any way." in a visible place | Labelled "Third-Party Notice" in a visible place on every page and in the app: "This site (app) is fan-made and not affiliated with Grinding Gear Games in any way." (GGG asks for "some form of" their sentence.) |
| Branding | Don't look official or use GGG/game logos like official platforms | No GGG logos; own icon and name |
| Limits on filter size, count, name length | Not documented | Still to measure (table above) |

## Test log

- (date) connected test account …
