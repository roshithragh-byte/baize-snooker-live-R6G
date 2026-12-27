# 14 — T07 Baize Demo Mode Vercel Deployment Evidence

**Task:** T07 — Baize Demo Mode Vercel Deployment  
**Implementation Branch:** `fix/baize-remediation`  
**Starting Baseline Commit (T06):** [`0eeac3494bbeb4f7899154cbd9695dfab62c64e5`](https://github.com/roshithrg147/baize-snooker-live/commit/0eeac3494bbeb4f7899154cbd9695dfab62c64e5)  
**Pinned T07 Application Commit:** [`6e0d3e30d43c713606b9065ab51e71f1d5224362`](https://github.com/roshithrg147/baize-snooker-live/commit/6e0d3e30d43c713606b9065ab51e71f1d5224362)  
**Untouched `main` Commit:** [`8d31ab7b6005e26a1e3733da30807a61f6e80262`](https://github.com/roshithrg147/baize-snooker-live/commit/8d31ab7b6005e26a1e3733da30807a61f6e80262)  
**Prior Evidence Branch Baseline:** [`2da93fbc05c46ad995af9661368e8d5cbbaafdd5`](https://github.com/roshithrg147/baize-snooker-live/commit/2da93fbc05c46ad995af9661368e8d5cbbaafdd5)  
**Verification Date:** 2026-12-27 (UTC)  
**Runtime Mode:** Demo Mode only (`SNOOKER_API_HEADER` unset; zero live `snooker.org` credentials)

---

## 1. Hosting & Owner Authorization Record

- **Vercel Team:** `SNOW CLOAK` (`slug: snow-cloak`, `id: team_8CocDNOfVAUq0B6xBqh59F0L`, plan: `hobby`)
- **Owner-confirmed eligibility (2026-12-28 Notion addendum & session approval):**
  - Strictly personal and non-commercial use.
  - Shared only with a small number of personal buddies/friends for informal feedback.
  - Reassessment/upgrade required before any client delivery, business development, marketing, or other commercial use.
- **Generated `*.vercel.app` URL accepted:** Owner explicitly accepted Vercel's first-deployment Production classification and generated `*.vercel.app` URL; custom domains remain prohibited.
- **No plan upgrade or charges:** Existing `SNOW CLOAK` Hobby plan (`$0/month`) used; no paid services, databases, or persistent caches added.

---

## 2. Deployment Identity & Configuration

| Field | Value |
| --- | --- |
| Vercel Project ID | `prj_iLJtFe7OLVZAwvH8O0vczQPJjzR2` |
| Vercel Project Name | `baize-snooker-live` |
| `autoAssignCustomDomains` | `false` (set before first deployment) |
| Framework / Build | `vite` / `npm run build` / `outputDirectory: dist` |
| Node.js Runtime | `26.x` (Fluid Compute enabled, region `iad1`) |
| Deployment ID | `dpl_6ej2aFQCxb7naJWq5P1PBpjJ7fFt` |
| Deployment Target / Classification | `production` (first deployment of new project; Demo Mode only) |
| Deployment State | `READY` (build completed in 9s; `ready` timestamp `1798399086295`) |
| Deployment-Specific URL | `https://baize-snooker-live-f0z40ux6o-snow-cloak.vercel.app` |
| Deployment Aliases | `baize-snooker-live-git-fix-baize-remediation-snow-cloak.vercel.app` |
| Project Domain Entry | `baize-snooker-live.vercel.app` (`apexName: vercel.app`, unserved `404` anonymously due to `autoAssignCustomDomains: false`) |
| Custom Domains Attached | **None** |
| Deployment Protection (`ssoProtection`) | `enabled: true`, `deploymentType: "all_except_custom_domains"` (team default; untouched) |
| Environment Variables (`SNOOKER_API_HEADER`) | **Unset** (no live API credentials configured) |
| Git Source | `roshithrg147/baize-snooker-live`, branch `fix/baize-remediation`, SHA `6e0d3e30d43c713606b9065ab51e71f1d5224362` |

### Anonymous vs. Protected Access Check
- Anonymous `curl` against `https://baize-snooker-live-f0z40ux6o-snow-cloak.vercel.app/` returned HTTP `302` (Vercel Authentication redirect due to default `ssoProtection: "all_except_custom_domains"`).
- Anonymous `curl` against `https://baize-snooker-live-git-fix-baize-remediation-snow-cloak.vercel.app/` returned HTTP `302`.
- Anonymous `curl` against `https://baize-snooker-live.vercel.app/` returned HTTP `404`.
- Authenticated verification used a temporary Vercel share URL (query token intentionally omitted from this report; never committed to Git). To share with personal buddies, the owner can generate/manage share links or adjust Deployment Protection in the Vercel dashboard.

---

## 3. Code Changes (Bounded T07 Scope)

Committed in [`6e0d3e30d43c713606b9065ab51e71f1d5224362`](https://github.com/roshithrg147/baize-snooker-live/commit/6e0d3e30d43c713606b9065ab51e71f1d5224362) (`4 files changed, 169 insertions(+), 3 deletions(-)`):

1. `server/index.ts` — Added optional `options: { serveStatic?: boolean } = {}` to `createApp()` (defaults to `process.env.VERCEL !== '1'`), guarded `express.static(distDir)` / SPA catch-all behind `serveStatic`, and added lightweight `GET /api/health` returning `{ ok: true, mode, demo, serverTime }`. Existing routes, T04 cache protections, and local `isMain` `app.listen()` entrypoint remain intact.
2. `api/index.ts` — Minimal Vercel serverless entrypoint exporting `default createApp(new SnookerService(), { serveStatic: false })` without calling `app.listen()`.
3. `vercel.json` — Vite static output (`dist`), `buildCommand: "npm run build"`, rewrite `/api/(.*)` → `/api/index`, and SPA fallback `/((?!api/).*)` → `/index.html`. No secrets or `env` blocks.
4. `tests/vercelAdapter.test.ts` — 3 TDD tests (failed before implementation, passed after) covering default export without listening, `/api/health`, Demo Mode zero-upstream assertion across core API endpoints, `POST /api/cache/clear` returning `404`, `GET /api/does-not-exist` returning `404`, and `vercel.json` structure.

---

## 4. Build, Test, Typecheck, Lint & Bundle Verification

### Local Automated Verification (CLI)

| Command | Result |
| --- | --- |
| `npx tsx --test tests/vercelAdapter.test.ts` (before fix) | FAIL — 3/3 failed as expected (missing `api/index.ts`, unknown `/api/*` returned `200`, missing `vercel.json`) |
| `npm test` (after fix) | PASS — 24/24 tests across 6 suites (`0` failed) |
| `npm run typecheck` | PASS |
| `npm run lint` (`oxlint`) | PASS — 0 warnings, 0 errors (26 files) |
| `npm run build` | PASS — client (`dist/assets/index-DTkR4tth.js` 299.77 kB, `dist/assets/index-DnoKR_V1.css` 23.37 kB, `dist/index.html` 1.07 kB) and server (`tsc -p tsconfig.server.json`) |
| `npx tsc --ignoreConfig --noEmit --module NodeNext --moduleResolution NodeNext --target ES2022 --strict --esModuleInterop --skipLibCheck api/index.ts` | PASS |
| Bundle secret scan (`dist/assets`) | Only literal instructional UI copy mentioning `SNOOKER_API_HEADER` from `src/App.tsx`; zero secrets, API headers, or tokens |

### Vercel Build Log Summary (`bld_qkkofn00a`, `iad1`, 2 cores / 8 GB)
- Cloned `github.com/roshithrg147/baize-snooker-live` (`fix/baize-remediation`, commit `6e0d3e3`) in `330ms`.
- Installed 134 packages in `5s` (`Vercel CLI 69.8.0`).
- Ran `npm run build` (`vite v8.4.6` built client in `427ms`; `tsc -p tsconfig.server.json` with TypeScript `7.1.2`).
- Build completed in `/vercel/output [9s]`; deployment completed; build cache uploaded (`48.93 MB`).
- Post-verification `get_runtime_logs` and `get_runtime_errors` returned **no logs / no runtime errors**.

---

## 5. Deployed Route & Security Verification

Tested against `https://baize-snooker-live-f0z40ux6o-snow-cloak.vercel.app` using Vercel MCP (`web_fetch_vercel_url`) and an authenticated session cookie (share token omitted):

| Method & Path | Status | Verification Summary |
| --- | --- | --- |
| `GET /` | `200` | Served Vite SPA HTML (`Baize — Snooker Scores & Live Updates`) |
| `GET /api/health` | `200` | `{"ok":true,"mode":"demo","demo":true,"serverTime":"..."}` |
| `GET /api/status` | `200` | `mode: "demo"`, `hasHeaderConfigured: false`, `season: 2026`, `attribution: "Data provided by snooker.org"` |
| `GET /api/live?tour=main` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, 6 synthetic matches |
| `GET /api/upcoming?tour=main` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, synthetic upcoming fixtures |
| `GET /api/results?tour=main&days=2` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, 10 synthetic results |
| `GET /api/match?e=2401&r=14&n=1` | `200` | `meta.mode: "demo"`, `2150` bytes JSON |
| `GET /api/events?tour=main` | `200` | `meta.mode: "demo"`, 8 synthetic events |
| `GET /api/events/2401` | `200` | `meta.mode: "demo"`, `25096` bytes JSON |
| `GET /api/rankings?type=MoneyRankings` | `200` | `meta.mode: "demo"`, 24 synthetic ranking rows |
| `GET /api/players/search?q=Ronnie` | `200` | `meta.mode: "demo"`, 1 match (`Ronnie O'Sullivan`) |
| `POST /api/demo/tick` | `200` | `10` bytes JSON (`demoTick` incremented in instance memory) |
| `POST /api/cache/clear` | `404` | `Cannot POST /api/cache/clear` (T04 route removal confirmed live) |
| `GET /api/does-not-exist` | `404` | `Cannot GET /api/does-not-exist` (does not return SPA HTML) |

---

## 6. Deployed Browser & Mobile Viewport Verification

Verified via built-in browser subagent against `https://baize-snooker-live-f0z40ux6o-snow-cloak.vercel.app/` (height `800px`; 15px Linux desktop vertical scrollbar reduces `html`/`body` layout width by 15px; `scrolledXDelta === 0` at every width via horizontal wheel probe):

| Viewport | Scores View | Rankings View | Notes |
| --- | --- | --- | --- |
| `320 × 800` | `htmlWidth=305`, `scrolledXDelta=0`, cards `277px`, scores & badges visible/unclipped | `htmlWidth=305`, `scrolledXDelta=0`, table `275px` inside `277px` card; Rank, inline movement, Player, Earnings, Follow (`28×28`) visible | Follow header trailing `W` touches right edge of `50px` fixed `th` |
| `360 × 800` | `htmlWidth=345`, `scrolledXDelta=0`, cards `317px`, unclipped | `htmlWidth=345`, `scrolledXDelta=0`, table `315px` inside `317px` card | Same `50px` `FOLLOW` header touch |
| `390 × 800` | `htmlWidth=375`, `scrolledXDelta=0`, cards `347px`, unclipped | `htmlWidth=375`, `scrolledXDelta=0`, table `345px` inside `347px` card | Visually inspected `390px` Rankings screenshot (`final_step_20.png`) |
| `430 × 800` | `htmlWidth=415`, `scrolledXDelta=0`, cards `387px`, unclipped | `htmlWidth=415`, `scrolledXDelta=0`, table `385px` inside `387px` card | Same `50px` `FOLLOW` header touch |

- **UI Demo Mode labeling:** `DEMO MODE` badge, `"Showing sample fixtures · add SNOOKER_API_HEADER to .env for live scores"`, and `"Simulate frame"` button rendered visibly with no loading skeletons stuck.
- **Console errors:** None observed across browser verification steps.
- **Interactive checks at `320 × 800`:** Follow/unfollow toggled cleanly in Rankings without navigation; MatchDrawer (`role="dialog"`) opened and closed cleanly from Scores; Tournaments and Following tabs rendered demo data.
- **Visual inspection:** Directly opened and inspected the `390px` Rankings screenshot (`final_step_20.png`) — confirmed Demo Mode banner, clear table rows, inline movement indicators, earnings, Follow stars, and the minor `FOLLOW` header right-edge clipping.

---

## 7. Known Limitations & Caveats

1. **SSO protection enabled by default:** Anonymous visitors hitting `baize-snooker-live-f0z40ux6o-snow-cloak.vercel.app` receive a `302` Vercel Authentication redirect unless using a share link or signed in to the team. `ssoProtection` was intentionally not disabled.
2. **Project domain not auto-assigned:** Because `autoAssignCustomDomains: false` was set prior to deployment, `https://baize-snooker-live.vercel.app/` returns `404` while `https://baize-snooker-live-f0z40ux6o-snow-cloak.vercel.app` serves the Demo Mode deployment.
3. **Browser network capture unavailable:** The browser verification surface reported `NETWORK_CAPTURE_UNAVAILABLE`, so zero-request verification to `snooker.org` is proven by unit test (`tests/vercelAdapter.test.ts` with `fetch` guard), unset `SNOOKER_API_HEADER`, and `/api/status` (`hasHeaderConfigured: false`) rather than a browser HAR capture.
4. **Pre-existing Demo Mode copy & minor mobile UI items (out of T07 scope):**
   - `src/components/RankingsView.tsx:57` displays `"2026/2027 official snooker.org standings and prize money"` and `src/components/MatchDrawer.tsx:291` displays `"Near-live frame score feed · Data provided by snooker.org"` even in Demo Mode (while the top status strip clearly labels `DEMO MODE` and sample fixtures).
   - `FOLLOW` header text slightly clips/touches the right edge of its `50px` mobile column; `.star-btn` touch target remains `28×28px` (backlog T10).
5. **Serverless ephemeral state:** `demoTick` and in-memory `Map` caches are process-local per Vercel Function instance and reset on cold starts; no persistent cache or database was added.
6. **Live mode untested:** Live `api.snooker.org` integration remains unverified; no approved `X-Requested-By` header is configured.
7. **Hobby plan boundary:** Approved strictly for personal/non-commercial feedback sharing. Plan reassessment is required prior to any commercial use.

---

## 8. Explicit Prohibition Compliance Checklist

- [x] `main` untouched (`8d31ab7b6005e26a1e3733da30807a61f6e80262`)
- [x] Prior evidence history preserved (base `2da93fbc05c46ad995af9661368e8d5cbbaafdd5`)
- [x] No custom domain attached or purchased
- [x] No live API credentials configured (`SNOOKER_API_HEADER` unset)
- [x] No Vercel plan upgrade or charges incurred (Hobby `$0/month`)
- [x] No promotion of a later deployment
- [x] No additional tasks started beyond T07
