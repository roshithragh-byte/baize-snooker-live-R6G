# 03 — Environment & Execution

## Environment Details

See full machine metadata in [logs/test-environment.md](logs/test-environment.md).

- **OS:** Linux 6.18.65 x86_64
- **Node.js / npm:** `v22.23.5` / `12.2.2`
- **Browser Automation:** Google Chrome `158.0.8127.36` + Python Playwright `1.65.2`
- **Missing optional tools:** Lighthouse, axe-core, pa11y CLIs are not installed.

## Checks Executed

| Check | Command | Exit Code | Result | Log |
| --- | --- | ---: | --- | --- |
| Automated unit/integration tests | N/A (no `test` script) | — | **NOT TESTED** | [logs/test.log](logs/test.log) |
| TypeScript check | `npm run typecheck` | 0 | **PASS** | [logs/test.log](logs/test.log) |
| Lint check | `npm run lint` (`oxlint`) | 0 | **PASS** (0 warnings, 0 errors, 20 files, 93 ms) | [logs/test.log](logs/test.log) |
| Production build | `npm run build` | 0 | **PASS** (client 511 ms + server `tsc`) | [logs/build.log](logs/build.log) |

## Local Server Startup

| Process | Command | URL | Startup Output | Log |
| --- | --- | --- | --- | --- |
| Backend proxy | `node dist-server/index.js` | `http://localhost:3001` | `[Baize Server] Listening on http://localhost:3001 · Mode: DEMO` | [logs/backend.log](logs/backend.log) |
| Frontend dev server | `npx vite --port 5173 --strictPort` | `http://localhost:5173` | `VITE v8.4.6 ready in 239 ms` | [logs/frontend.log](logs/frontend.log) |

Both servers were cleanly stopped after audit completion.

## Backend API Probe Results (Demo Mode)

| Method | Path | HTTP | Latency | Payload / Notes |
| --- | --- | ---: | ---: | --- |
| GET | `/api/status` | 200 | 28.5 ms | `mode: demo`, `season: 2026`, `demoTick: 0`, `cachedPlayers: 38` |
| GET | `/api/live?tour=main` | 200 | 5.9 ms | `items=6` (9,848 bytes) |
| GET | `/api/live?tour=q` | 200 | 2.3 ms | `items=3` |
| GET | `/api/live?tour=women` | 200 | 2.0 ms | `items=2` |
| GET | `/api/live?tour=seniors` | 200 | 2.0 ms | `items=2` |
| GET | `/api/live?tour=invalid` | 200 | 2.2 ms | Silently coerced to `main` (`items=6`) — see `DATA-002` |
| GET | `/api/upcoming?tour=main` | 200 | 9.0 ms | `items=9` (7,037 bytes) |
| GET | `/api/results?tour=main&days=2` | 200 | 2.6 ms | `items=10` (16,514 bytes) |
| GET | `/api/results?tour=main&days=0` | 200 | 2.7 ms | `items=4` |
| GET | `/api/results?tour=main&days=99` | 200 | 2.3 ms | Clamped to 7, returned 30-day demo items (`items=14`) — see `DATA-002` |
| GET | `/api/results?tour=main&days=-5` | 200 | 1.7 ms | Silently clamped to 0 (`items=4`) |
| GET | `/api/results?tour=main&days=abc` | 200 | 2.0 ms | Silently fell back to default 2 (`items=10`) |
| GET | `/api/match?e=2401&r=14&n=1` | 200 | 2.0 ms | Valid match payload |
| GET | `/api/match?e=2401&r=99&n=99` | 404 | 1.9 ms | `{"error":"Match not found"}` |
| GET | `/api/match?e=bad&r=1&n=1` | 400 | 1.3 ms | Validation error |
| GET | `/api/match` | 400 | 1.2 ms | Validation error |
| GET | `/api/events?tour=main` | 200 | 1.9 ms | `items=8` |
| GET | `/api/events/2401` | 200 | 2.4 ms | `event=true`, `rounds=5`, `matches=15` |
| GET | `/api/events/999999` | 200 | 1.6 ms | `event=null`, `rounds=0`, `matches=0` (expected `404`) — see `DATA-002` |
| GET | `/api/events/abc` | 400 | 1.2 ms | `{"error":"Invalid eventId"}` |
| GET | `/api/rankings?type=MoneyRankings` | 200 | 2.3 ms | `items=24` |
| GET | `/api/rankings?type=InvalidType` | 200 | 1.5 ms | Silently coerced to `MoneyRankings` |
| GET | `/api/players/search?q=trump` | 200 | 1.7 ms | `items=1` |
| POST | `/api/cache/clear` | 200 | 1.4 ms | Unauthenticated, no `isLiveMode()` guard — see `SEC-001` |
| POST | `/api/demo/tick` | 200 | 1.4 ms | Advanced `demoTick` (reset back to `0` before screenshots) |

## Browser Console & Network Errors (Happy Path)

- **Console errors across all 6 viewports:** `0`
- **Console warnings across all 6 viewports:** `0`
- **Failed network requests across all 6 viewports:** `0`

## Live Upstream Limitation

`SNOOKER_API_HEADER` was not set in this environment, so `api.snooker.org` was **NOT TESTED** live. All runtime results reflect Demo Mode fixture responses served by the real Express backend.
