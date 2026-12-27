# 07 — Data Correctness, Security & Backend Reliability Audit

## Verified Runtime Defects

### 1. Frame Score Parser (`server/frameParser.ts`) — **`DATA-001` (P1)**
Executed directly against compiled `dist-server/frameParser.js`:

| Input `FrameScores` | Actual Output | Problem |
| --- | --- | --- |
| `"68-24, 14-89(72), 104(104)-0, 72-31"` | 4 frames parsed accurately | OK |
| `"68-24 (51); 0-112 (112); 71-5"` | Frame 1: `score1=68, score2=24, break2=51` | **Misattributed:** trailing `(51)` attached to Player 2 (who scored 24!) |
| `"147(147)-0, 62(50,62)-12"` | Only Frame 1 returned | **Dropped frame:** `split(/[,;]+/)` splits inside `(50,62)` |
| `"65(50)-12 31-70(64)"` | 2 frames parsed accurately | OK |
| `"12-65(55), (incomplete)"` | 1 frame parsed; invalid suffix dropped | OK |
| `"<b>72(60)-14</b>, 84-0"` | HTML stripped, 2 frames parsed | OK |
| `"garbage input"` / `""` | `[]` | OK |

### 2. HTTP Semantics & Silent Parameter Coercion (`server/index.ts`, `server/snookerClient.ts`) — **`DATA-002` (P2)**
- `GET /api/events/999999` returns HTTP **`200 OK`** with `{ event: null, rounds: [], matches: [] }` instead of `404`.
- `GET /api/live?tour=invalid` silently coerces to `main` (`200 OK`).
- `GET /api/rankings?type=InvalidType` silently coerces to `MoneyRankings` (`200 OK`).
- `GET /api/results?days=99` silently clamps to `7`, and in Demo Mode `clampedDays >= 7` widens the cutoff to **30 days** (`server/snookerClient.ts:552`), returning `14` items.
- `GET /api/results?days=-5` silently clamps to `0`; `days=abc` silently falls back to `2`.

### 3. Operational Cache-Bypass & Security Exposure — **`SEC-001` (P1)** & **`SEC-002` (P3)**
- **`POST /api/cache/clear`** (`server/index.ts:42-45`): Completely unauthenticated with **no `isLiveMode()` guard** (unlike `/api/demo/tick`). Verified `HTTP 200 {"ok":true}` runtime.
- **`?force=1`** (`server/index.ts:50, 61, 73`): Unauthenticated cache bypass on `/api/live`, `/api/upcoming`, `/api/results`.
- **Hardcoded `force=true` in `getMatch()`** (`server/snookerClient.ts:591`): Every single `GET /api/match` bypasses the 35-second TTL cache and hits `api.snooker.org` directly.
- **`app.use(cors())`** (`server/index.ts:15`): Allows wildcard `*` cross-origin access (verified header `Access-Control-Allow-Origin: *`). No Express rate limiting, no security headers (e.g., `helmet`), no structured request logging/observability.

## Source-Level Reliability Observations (Live Mode NOT TESTED)

- **Double backoff sleep (`DATA-003`, `server/snookerClient.ts:137-162`):** On HTTP `403`/`429`, the inner branch sleeps `1200 * 2^attempt` ms AND throws into the outer `catch` block which sleeps an additional `800 * (attempt + 1)` ms per retry (~11.6s total delay).
- **Silent error swallowing (`DATA-003`, `server/snookerClient.ts:252,272,290,310,332,458,747`):** Seven empty `catch {}` blocks hide upstream failures for players, events, rounds, and previous rankings with zero logging.
- **Capped lazy enrichment (`DATA-003`, `server/snookerClient.ts:380-401`):** `normalizeMatches()` caps lookups at `8` missing events and `12` missing players per call; excess IDs render permanently as `Event #<id>` / `Player #<id>` until cache clears or another request enriches them.
- **Unbounded in-memory Maps (`DATA-003`):** `cache`, `playerMap`, `eventMap`, and `roundMap` have no maximum size or eviction policy.
- **No runtime schema validation:** Upstream `api.snooker.org` JSON payloads are cast with `as T` with no runtime schema checks (e.g., Zod).
- **Composite match key:** Correctly uses `${EventID}:${Round}:${Number}` instead of unstable `ID` (**PASS**).
- **Concurrent upstream deduplication:** `this.inflight` Map properly collapses simultaneous identical queries (**PASS**, source-verified).
- **Timezone handling:** `getEventPhase()` (`src/utils.ts:130-136`) parses `YYYY-MM-DD` as UTC midnight, which can shift event active/completed boundaries by ±1 day for users in India (`UTC+05:30`) or the Americas.
- **Stale polling in `MatchDrawer` (`FUNC-001`, `src/components/MatchDrawer.tsx:31`):** Uses `initialMatch.status === 1 ? 35_000 : false` instead of reading `query.state.data?.data?.status`.
- **No automated unit tests (`TEST-001`):** `frameParser.ts` and `snookerClient.ts` have zero automated test coverage.
