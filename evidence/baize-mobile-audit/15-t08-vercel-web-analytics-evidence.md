# 15 — T08 Vercel Web Analytics Integration & Deployment Evidence

**Task:** T08 — Vercel Web Analytics (aggregate visitor measurement)  
**Implementation Branch:** `fix/baize-remediation`  
**Starting Baseline Commit (T07):** [`6e0d3e30d43c713606b9065ab51e71f1d5224362`](https://github.com/roshithrg147/baize-snooker-live/commit/6e0d3e30d43c713606b9065ab51e71f1d5224362)  
**Pinned T08 Application Commit:** [`36e61e15b08a54bca55e4d5a4a6fdc08f2246825`](https://github.com/roshithrg147/baize-snooker-live/commit/36e61e15b08a54bca55e4d5a4a6fdc08f2246825)  
**Untouched `main` Commit:** [`8d31ab7b6005e26a1e3733da30807a61f6e80262`](https://github.com/roshithrg147/baize-snooker-live/commit/8d31ab7b6005e26a1e3733da30807a61f6e80262)  
**Prior Evidence Branch Baseline:** [`cfc7340c02226c6ca485ef4f7bcd0d3b22a7877e`](https://github.com/roshithrg147/baize-snooker-live/commit/cfc7340c02226c6ca485ef4f7bcd0d3b22a7877e)  
**Verification Date:** 2026-12-27 (UTC)  
**Runtime Mode:** Demo Mode only (`SNOOKER_API_HEADER` unset; zero live `snooker.org` credentials)

---

## 1. Vercel Project & Web Analytics State

| Field | Value |
| --- | --- |
| Vercel Team | `SNOW CLOAK` (`slug: snow-cloak`, `id: team_8CocDNOfVAUq0B6xBqh59F0L`, plan: `hobby`) |
| Vercel Project | `baize-snooker-live` (`prj_iLJtFe7OLVZAwvH8O0vczQPJjzR2`) |
| Prior Deployment (T07) | `dpl_6ej2aFQCxb7naJWq5P1PBpjJ7fFt` (`baize-snooker-live-f0z40ux6o-snow-cloak.vercel.app`) |
| Prior `webAnalytics` State | `{ enabledAt: null, disabledAt: null }` |
| Updated `webAnalytics` State | `{ enabledAt: 1798400404996, disabledAt: null }` (enabled via `enable_web_analytics`, verified via `get_project`) |
| New Deployment ID | `dpl_DV5ptH6aKT9prB7cdVAhp1KKa3Qy` |
| Deployment Target / State | `production` / `READY` (build completed in `5s`, `ready` timestamp `1798400491089`) |
| New Deployment-Specific URL | `https://baize-snooker-live-gbtabh51m-snow-cloak.vercel.app` |
| Updated Branch Alias | `baize-snooker-live-git-fix-baize-remediation-snow-cloak.vercel.app` |
| Project Domain Entry | `baize-snooker-live.vercel.app` (unserved `404` anonymously; `autoAssignCustomDomains: false`) |
| Custom Domains Attached | **None** |
| `ssoProtection` | `enabled: true`, `deploymentType: "all_except_custom_domains"` (unchanged) |
| Environment Variables | `SNOOKER_API_HEADER` **unset** (no live API credentials) |
| Persistent Git Connection | None configured on project; deployed via `create_deployment` with `gitSource` on `fix/baize-remediation` |

### Privacy & Measurement Note
Vercel Web Analytics records **aggregate** unique visitor counts (short-lived daily hashes), page views, referrers where available, and device/OS/browser/country breakdowns without third-party cookies. It does **not** identify individual visitors by name, email, or account, and no custom events, login, fingerprinting, session replay, or third-party trackers were added.

---

## 2. Exact Code & Dependency Changes

Committed in [`36e61e15b08a54bca55e4d5a4a6fdc08f2246825`](https://github.com/roshithrg147/baize-snooker-live/commit/36e61e15b08a54bca55e4d5a4a6fdc08f2246825) (`4 files changed, 108 insertions(+), 5 deletions(-)`):

1. `package.json` & `package-lock.json` — Added official `@vercel/analytics` (`^2.0.1`, resolved `2.0.1`). No third-party tracking packages added.
2. `src/main.tsx` — Imported `{ Analytics } from '@vercel/analytics/react'` and mounted `<Analytics />` once inside the React root (`<QueryClientProvider>`). No `mode="production"` override (so local development does not pollute production analytics) and no custom `track()` events or `beforeSend` personal-data hooks.
3. `tests/webAnalytics.test.ts` — Added 3 TDD tests verifying `@vercel/analytics` is declared without third-party trackers, `<Analytics />` is imported and mounted exactly once in `src/main.tsx`, and no other `src/` file imports `@vercel/analytics` or calls `track()`.

---

## 3. Local & Vercel Build Verification

### Local Automated Verification (CLI)

| Command | Result |
| --- | --- |
| `npx tsx --test tests/webAnalytics.test.ts` (before edit) | FAIL — 1 pass, 2 fail as expected (`<Analytics />` not yet imported/mounted in `src/main.tsx`) |
| `npm test` (after edit) | PASS — 27/27 tests across 7 suites (`0` failed) |
| `npm run typecheck` | PASS |
| `npm run lint` (`oxlint`) | PASS — 0 warnings, 0 errors (27 files) |
| `npm run build` | PASS — client (`dist/assets/index-C9URP3I6.js` 302.25 kB / 92.75 kB gzip, `dist/assets/index-DnoKR_V1.css` 23.37 kB, `dist/index.html` 1.07 kB) and server (`tsc -p tsconfig.server.json`) |
| Bundle check (`dist/assets/index-C9URP3I6.js`) | Confirmed presence of `@vercel/analytics` and `/_vercel/insights/script.js` |

### Vercel Build Log Summary (`iad1`, 2 cores / 8 GB)
- Cloned `github.com/roshithrg147/baize-snooker-live` (`fix/baize-remediation`, commit `36e61e1`) in `357ms`.
- Restored build cache from `dpl_6ej2aFQCxb7naJWq5P1PBpjJ7fFt`; installed 1 new package (`@vercel/analytics`) in `788ms`.
- Ran `npm run build` (`vite v8.4.6` client built in `932ms`; `tsc -p tsconfig.server.json` with TypeScript `7.1.2`).
- Build completed in `/vercel/output [5s]`; deployment completed; build cache uploaded (`49.07 MB`).
- Post-deployment `get_runtime_errors` returned **no runtime errors**.

---

## 4. Deployed Analytics, Route, Security & Browser Verification

### Anonymous Protection Check (`curl`)
- `https://baize-snooker-live-gbtabh51m-snow-cloak.vercel.app/` → `302` (SSO protection preserved)
- `https://baize-snooker-live-git-fix-baize-remediation-snow-cloak.vercel.app/` → `302` (SSO protection preserved)
- `https://baize-snooker-live.vercel.app/` → `404` (no auto-assigned custom/project production domain)

### Authenticated Endpoint & Analytics Script Checks (share token omitted)

| Method & Path | Status | Verification Summary |
| --- | --- | --- |
| `GET /` | `200` | Served Vite SPA HTML referencing `/assets/index-C9URP3I6.js` |
| `GET /_vercel/insights/script.js` | `200` | `application/javascript; charset=utf-8` (`4518` bytes, `x-vercel-cache: HIT`). Official Vercel script confirmed to skip automated clients (`navigator.webdriver` / `Headless`) and listen to `history.pushState`/`popstate`. |
| `GET /api/health` | `200` | `{"ok":true,"mode":"demo","demo":true,"serverTime":"..."}` |
| `GET /api/status` | `200` | `mode: "demo"`, `hasHeaderConfigured: false`, `season: 2026` |
| `GET /api/live?tour=main` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, 6 synthetic matches |
| `GET /api/rankings?type=MoneyRankings` | `200` | `meta.mode: "demo"`, 24 synthetic ranking rows |
| `POST /api/cache/clear` | `404` | `Cannot POST /api/cache/clear` (T04 safeguard intact) |
| `GET /api/does-not-exist` | `404` | `Cannot GET /api/does-not-exist` (no SPA HTML fallback) |

### Browser Verification (`https://baize-snooker-live-gbtabh51m-snow-cloak.vercel.app/`)
- Loaded with HTTP `200`, title `Baize — Snooker Scores & Live Updates`, visible `DEMO MODE` badge, `"Showing sample fixtures · add SNOOKER_API_HEADER to .env for live scores"`, and 6 sample match cards with zero stuck loading skeletons.
- Zero `ConsoleErrors` across initial load, switching to `Rankings`, and returning to `Scores`.
- Visually inspected `final_step_6.png` (desktop Scores view): clean Demo Mode banner and match cards.
- **Tool limitation disclosures:**
  - `page.networkRequests()` returned `NETWORK_CAPTURE_UNAVAILABLE`, so live browser beacon POST requests to `/_vercel/insights/view` could not be captured.
  - The browser sandbox strips `<script>` tags from `page.content()` and `page.locator('script')`, so runtime `<script src="/_vercel/insights/script.js">` DOM injection could not be independently asserted inside that sandbox. It is corroborated by the deployed bundle (`index-C9URP3I6.js`) containing `/_vercel/insights/script.js` and Vercel serving `/_vercel/insights/script.js` (`200`).

### Dashboard Metrics Status (`count_pageviews`)
- Queried `2026-12-27T00:00:00.000Z` → `2026-12-28T00:00:00.000Z`: **`visitors: 0`, `pageviews: 0`**.
- This is expected immediately after enablement/deployment because Vercel's script intentionally ignores automated headless/webdriver traffic (`navigator.webdriver || navigator.userAgent.includes("Headless")`), and dashboard aggregation only populates after real non-headless browser visits (plus any ingestion delay).

---

## 5. Known Limitations

1. **SPA state-based tabs not counted as separate page views:** `src/App.tsx` switches tabs (`Scores`, `Tournaments`, `Rankings`, `Following`) using React `useState` without changing the URL. Vercel's generic React script tracks page loads and `history.pushState`/`popstate` changes, so all tab interactions currently count under `/`. No URL routing refactor or Hobby custom events were added.
2. **Automated/headless visits excluded by Vercel:** Headless verification browsers will not increment dashboard visitor/pageview counts; verify ingestion after the first real browser visit (allowing for aggregation delay).
3. **SSO protection preserved:** Anonymous requests receive HTTP `302` unless accessed via team login or a share link.
4. **No live API / ephemeral serverless state:** Demo Mode remains active (`SNOOKER_API_HEADER` unset); `demoTick` and in-memory caches remain per-instance.
5. **Pre-existing T07 notes unchanged:** Minor `FOLLOW` header edge touch at narrow mobile widths, `28×28px` `.star-btn` touch target (backlog T10), and Demo Mode copy in `RankingsView.tsx:57` / `MatchDrawer.tsx:291` were not altered in T08.
6. **Hobby plan boundary:** Approved strictly for personal/non-commercial feedback sharing. Reassess hosting before any commercial use.

---

## 6. Explicit Boundary Compliance Checklist

- [x] Existing Vercel project reused (`prj_iLJtFe7OLVZAwvH8O0vczQPJjzR2`); no new project created
- [x] `main` untouched (`8d31ab7b6005e26a1e3733da30807a61f6e80262`)
- [x] Prior evidence history preserved (`cfc7340c02226c6ca485ef4f7bcd0d3b22a7877e`)
- [x] No custom domain attached (`autoAssignCustomDomains: false`)
- [x] No live API credentials configured (`SNOOKER_API_HEADER` unset)
- [x] Team SSO protection unchanged (`all_except_custom_domains`)
- [x] Hobby plan unchanged; no upgrades or charges incurred
- [x] No third-party tracking, cookies, custom events, or visitor identity collection added
- [x] No additional tasks started beyond T08
