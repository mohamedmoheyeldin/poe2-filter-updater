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

## Test log

- (date) connected test account …
