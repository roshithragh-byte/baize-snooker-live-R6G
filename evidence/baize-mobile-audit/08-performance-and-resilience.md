# 08 — Performance & Resilience Audit

**Disclaimer:** Lighthouse is not installed in this environment; no fabricated Lighthouse scores are included. All metrics below come from **actual Playwright `PerformanceNavigationTiming` / `ResourceTiming`**, **Vite build output**, and **controlled network simulations** (clearly labeled as simulated).

## Build Output & Bundle Size (`logs/build.log`)

| Asset | Raw Size | Gzip Size | Notes |
| --- | ---: | ---: | --- |
| `dist/index.html` | `1.07 kB` | `0.55 kB` | Clean entry HTML |
| `dist/assets/index-DeNTNIPI.css` | `22.39 kB` | `4.99 kB` | Single Vanilla CSS bundle |
| `dist/assets/index-B24w7Jat.js` | `299.48 kB` | `91.62 kB` | React 19 + TanStack Query + lucide-react |
| `dist/icons.svg` | `5.0 kB` | — | **Unused Vite template asset** (`PERF-001`) |
| `dist-server/*` | `~69 kB` | — | Compiled Node server (incl. 32 kB `mockData.js`) |

## Initial Page Load Timings (Local Demo Mode, Unthrottled)

| Viewport | Wall Load (`networkidle`) | `DOMContentLoaded` | `loadEvent` | Total Resources |
| --- | ---: | ---: | ---: | ---: |
| `320 × 700` | `1,475.7 ms` | — | — | — |
| `360 × 800` | `858.5 ms` | — | — | — |
| `390 × 844` | `873.7 ms` | `226 ms` | `228 ms` | `31` |
| `430 × 932` | `864.8 ms` | — | — | — |
| `768 × 1024` | `902.0 ms` | — | — | — |
| `1440 × 900` | `926.4 ms` | `242 ms` | `245 ms` | `31` |

## API Calls Fired on Initial Landing (`Live & Today`)

Five API calls execute **eagerly on initial load** even when only `Live & Today` is visible (`PERF-001`):

| Endpoint | 390px Duration | Desktop Duration | Transfer Size |
| --- | ---: | ---: | ---: |
| `/api/status` | `7 ms` | `18 ms` | `512 B` |
| `/api/live?tour=main` | `8 ms` | `18 ms` | `10,152 B` |
| `/api/upcoming?tour=main` | `10 ms` | `18 ms` | `7,338 B` |
| `/api/results?tour=main&days=2` | `11 ms` | `23 ms` | `16,814 B` |
| `/api/rankings?type=MoneyRankings` | `12 ms` | `28 ms` | `7,662 B` |

In live mode against `api.snooker.org`, this eager fan-out increases cold-start latency and risk of `403` rate limiting.

## Concurrency Test (10 Simultaneous `GET /api/live?tour=main`, Demo Mode)

- Total elapsed: **`285.0 ms`**
- HTTP statuses: **`{200}`** (10/10 succeeded)
- Per-request latency: min **`217.2 ms`** / max **`269.3 ms`**
- Live-mode upstream deduplication (`this.inflight`): **NOT TESTED** against upstream (source-inspected in `server/snookerClient.ts:116-120`).

## Resilience Tests (SIMULATED via Playwright `page.route()` at `390×844`)

| Scenario | Observed Behaviour | Result | Screenshot / Ref |
| --- | --- | --- | --- |
| Slow network (`1.5s` delay on `/api/live`) | Shimmer `.skeleton-card` rendered cleanly while loading; header chips showed misleading `0` counts | **PARTIAL PASS** | `screenshots/390px/11-loading-skeleton-simulated.png` (`MOB-006`) |
| Empty API response (`data: []`) | Clean empty state rendered, but used internal jargon (`"±147 minute window"`) and lacked a CTA to Upcoming/Results | **PASS (minor UX issue)** | `screenshots/390px/09-empty-state-simulated.png` (`UX-003`) |
| HTTP `500` error | Alert banner displayed (`Unable to load match feed: Upstream snooker.org unavailable`), **plus** contradictory empty state below it, **no Retry button** | **FAIL** | `screenshots/390px/10-error-state-simulated.png` (`MOB-003`) |
| Malformed HTML `200` (`<html>502 Bad Gateway</html>`) | Displayed raw JS JSON parse message: `Unexpected token '<', "<html><bod"... is not valid JSON` | **FAIL** | `FUNC-005` |
| Offline mode → online recovery | Existing `6` cached cards retained while offline (`0` alerts shown on manual refresh — silent failure!), recovered cleanly online | **PARTIAL PASS** | `alerts_while_offline: 0`, `cards_retained: 6` |
| API timeout (10s upstream `AbortController`) | **NOT TESTED** against live upstream; source-verified `setTimeout(() => controller.abort(), 10_000)` in `server/snookerClient.ts:129` | **NOT TESTED (live)** | Source inspection |

## Re-render Observation (Source Inspection)

- `src/App.tsx:35-38` runs `setInterval(() => setClockTick((t) => t + 1), 15_000)` at the **root `App` component**, causing the entire component tree (every tab and card) to re-render every 15 seconds solely to update the `"updated Xs ago"` label in the status strip. Isolating that timer into a tiny `UpdatedLabel` component eliminates unnecessary root re-renders.
