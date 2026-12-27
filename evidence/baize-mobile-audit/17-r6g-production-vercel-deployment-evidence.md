# 17 — R6G Fork Production Vercel Deployment Evidence

**Task:** Approved Vercel production deployment from verified fork `roshithragh-byte/baize-snooker-live-R6G`  
**Source Repository:** [`roshithragh-byte/baize-snooker-live-R6G`](https://github.com/roshithragh-byte/baize-snooker-live-R6G) (GitHub Repo ID: `1514275467`, branch `main`)  
**Exact Deployed Commit SHA:** [`c98dc084447e44c781fc1c3df5514393a7bb4b33`](https://github.com/roshithragh-byte/baize-snooker-live-R6G/commit/c98dc084447e44c781fc1c3df5514393a7bb4b33) (`feat(ui): modernize Baize interface with Stitch design system (T09)`)  
**Prior Evidence Branch Baseline:** [`14f82fbb4dae06588ecc3d035363dc454b2d7919`](https://github.com/roshithrg147/baize-snooker-live/commit/14f82fbb4dae06588ecc3d035363dc454b2d7919)  
**Deployment Timestamp (UTC):** `2026-12-27T21:53:38Z` → `READY` at `2026-12-27T21:53:53Z` (build duration ~13.8 s)  
**Runtime Mode:** Demo Mode only (`SNOOKER_API_HEADER` unset; zero environment variables configured)

---

## 1. Source & Hosting Identity Verification

| Check | Verified Value |
| --- | --- |
| Local `HEAD` SHA | `c98dc084447e44c781fc1c3df5514393a7bb4b33` |
| Remote `fork` (`roshithragh-byte/baize-snooker-live-R6G`) `refs/heads/main` | `c98dc084447e44c781fc1c3df5514393a7bb4b33` (exact match) |
| Vercel Account | `roshithragh-byte` (ID: `xk94DediiIBPPeZeLzoYRAQc`, email: `roshithragh@gmail.com`) |
| Vercel Team | `SNOW CLOAK` (slug: `snow-cloak`, ID: `team_8CocDNOfVAUq0B6xBqh59F0L`) |
| Billing Plan | `hobby` (`active`, unchanged; no upgrades or charges incurred) |
| GitHub Namespace on Vercel | `roshithragh-byte` (installation ID: `151553027`) |
| Vercel Project | `baize-snooker-live-r6g` (`prj_BdAFlbqzwyVd0nk4a8KZi82APrQ4`) |
| Connected Git Repository | `github` → `roshithragh-byte/baize-snooker-live-R6G` (only this fork linked) |
| Production Branch | `main` |

---

## 2. Deployment & Project Configuration

| Setting | Value |
| --- | --- |
| Deployment ID | `dpl_DgGm5Q7XtFFcnRb26XA1cY6jdB89` |
| Deployment URL | `https://baize-snooker-live-r6g-4p0uw7j81-snow-cloak.vercel.app` |
| Project Aliases | `https://baize-snooker-live-r6g.vercel.app`, `https://baize-snooker-live-r6g-snow-cloak.vercel.app`, `https://baize-snooker-live-r6g-git-main-snow-cloak.vercel.app` |
| Target | `production` |
| State | `READY` (`aliasError: null`) |
| Region | `iad1` (Washington, D.C., USA — East) |
| Framework | `vite` (matches `vercel.json`) |
| Build Command | `npm run build` (`npm run build:client && npm run build:server`) |
| Output Directory | `dist` |
| API Routing (`vercel.json`) | `/api/(.*)` → `/api/index` (Express app from `server/index.ts`, `serveStatic: false`); `/((?!api/).*)` → `/index.html` |
| Node Version | `26.x` |
| Compute / Build Machine | `fluid: true`, `functionDefaultMemoryType: standard`, `functionDefaultTimeout: 300`, `buildMachineType: basic` (Hobby defaults) |
| Environment Variables | `[]` (`hiddenProductionEnvCount: 0`; `SNOOKER_API_HEADER` unset) |
| Custom Domains | **None** (`autoAssignCustomDomains: false`; only `.vercel.app` default domain present) |
| `ssoProtection` | `enabled: true`, `deploymentType: "all"` (hardened from team default `"all_except_custom_domains"` — see Section 4) |
| `passwordProtection` | `enabled: false` |
| `trustedIps` | `enabled: false` |
| Project `webAnalytics` | `enabledAt: null`, `disabledAt: null` (see Section 5) |

---

## 3. Vercel Build Summary (`dpl_DgGm5Q7XtFFcnRb26XA1cY6jdB89`)

- Cloned `github.com/roshithragh-byte/baize-snooker-live-R6G` (`Branch: main`, `Commit: c98dc08`) in `190ms`.
- Installed 135 packages in `4s` (`Vercel CLI 69.8.0`).
- `npm run build:client` (`tsc -b && vite build`, `vite v8.4.6`) transformed `2299` modules in `435ms`:
  - `dist/index.html` — `1.17 kB` (gzip `0.60 kB`)
  - `dist/assets/index-DA4DwNGQ.css` — `41.29 kB` (gzip `7.54 kB`)
  - `dist/assets/index-HfZqQ3nn.js` — `317.29 kB` (gzip `95.89 kB`)
- `npm run build:server` (`tsc -p tsconfig.server.json`, TypeScript `7.1.2`) succeeded.
- `Build Completed in /vercel/output [7s]`.
- `get_runtime_logs` for `dpl_DgGm5Q7XtFFcnRb26XA1cY6jdB89` returned **no logs / no runtime errors**.

---

## 4. Access Protection Verification & Hardening

### Initial Observation
Right after project creation, `baize-snooker-live-r6g` inherited the `SNOW CLOAK` team default `ssoProtection`: `enabled: true`, `deploymentType: "all_except_custom_domains"` (Vercel Standard Protection). Because this deployment used `target: "production"`, the primary alias `https://baize-snooker-live-r6g.vercel.app` was initially reachable anonymously (`HTTP/2 200`), while generated/branch URLs (`baize-snooker-live-r6g-4p0uw7j81-snow-cloak.vercel.app`, `baize-snooker-live-r6g-snow-cloak.vercel.app`, `baize-snooker-live-r6g-git-main-snow-cloak.vercel.app`) returned `HTTP/2 302` redirects to `https://vercel.com/sso-api`.

### Corrective Hardening (No Cost, No App Changes)
Updated project settings via `update_project` to:
- `ssoProtection: { deploymentType: "all" }`
- `autoAssignCustomDomains: false`

### Post-Hardening Unauthenticated `curl` Checks (All Blocked)

| URL | HTTP Status | Result |
| --- | --- | --- |
| `GET https://baize-snooker-live-r6g.vercel.app/` | `302` | Redirects to `https://vercel.com/sso-api?...` |
| `GET https://baize-snooker-live-r6g.vercel.app/api/health` | `302` | Redirects to `https://vercel.com/sso-api?...` |
| `GET https://baize-snooker-live-r6g-4p0uw7j81-snow-cloak.vercel.app/` | `302` | Redirects to `https://vercel.com/sso-api?...` |
| `GET https://baize-snooker-live-r6g-4p0uw7j81-snow-cloak.vercel.app/api/health` | `302` | Redirects to `https://vercel.com/sso-api?...` |
| `GET https://baize-snooker-live-r6g-snow-cloak.vercel.app/` | `302` | Redirects to `https://vercel.com/sso-api?...` |
| `GET https://baize-snooker-live-r6g-git-main-snow-cloak.vercel.app/` | `302` | Redirects to `https://vercel.com/sso-api?...` |

---

## 5. Endpoint, Frontend, Stitch UI, Demo Mode & Analytics Verification

Authenticated checks ran via Vercel MCP (`web_fetch_vercel_url`; temporary share token omitted) and pre-hardening direct `curl` probes (no secrets printed):

| Route | HTTP Status | Verification Result |
| --- | --- | --- |
| `GET /` | `200` | Served Vite SPA HTML (`Baize Snooker Live — Scores & Fixtures`, `<html lang="en" class="dark">`, `theme-color: #0B0F0C`, Google Fonts `Instrument Sans`, `Spline Sans Mono`, `Wix Madefor Display`, `/assets/index-HfZqQ3nn.js`, `/assets/index-DA4DwNGQ.css`) |
| `GET /rankings` (SPA rewrite) | `200` | Returned `text/html; charset=utf-8` SPA fallback |
| `GET /manifest.webmanifest` | `200` | Valid JSON manifest (`application/manifest+json; charset=utf-8`, `400` bytes) |
| `GET /assets/hero-arena.jpg` | `200` | `image/jpeg`, `109105` bytes |
| `GET /assets/index-DA4DwNGQ.css` | `200` | Confirmed Stitch tokens (`#0b0f0c`, `#0f6e48`, `#84d8a9`) and fonts (`Instrument Sans`, `Spline Sans Mono`, `Wix Madefor Display`) |
| `GET /assets/index-HfZqQ3nn.js` | `200` | Confirmed Stitch copy/assets (`World Tour Centre`, `hero-arena.jpg`, `Demo Mode`, `mobile-nav-live`) and `@vercel/analytics` loader (`_vercel/insights`, `va.vercel-scripts`, `vaq`) |
| `GET /_vercel/insights/script.js` | `200` | `application/javascript; charset=utf-8`, `4518` bytes, `x-vercel-cache: HIT` |
| `GET /api/health` | `200` | `{"ok":true,"mode":"demo","demo":true,"serverTime":"2026-12-27T21:54:12.083Z"}` |
| `GET /api/status` | `200` | `mode: "demo"`, `hasHeaderConfigured: false`, `season: 2026`, `demoTick: 0`, `attribution: "Data provided by snooker.org"` |
| `GET /api/live?tour=main` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, `6` synthetic matches |
| `GET /api/upcoming?tour=main` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, synthetic upcoming fixtures (`Scottish Open 2026`, `Masters 2027`) |
| `GET /api/results?tour=main&days=2` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, `10` synthetic results |
| `GET /api/match?e=2401&r=14&n=1` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, frame-by-frame synthetic detail (Judd Trump vs Ronnie O'Sullivan, 4–3) |
| `GET /api/events?tour=main` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, `8` synthetic events |
| `GET /api/events/2401` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, Scottish Open 2026 detail JSON |
| `GET /api/rankings?type=MoneyRankings` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, `24` synthetic ranking rows |
| `GET /api/players/search?q=Trump` | `200` | `meta.mode: "demo"`, `hasHeaderConfigured: false`, `1` match (`Judd Trump`) |
| `GET /api/cache/clear` | `404` | `Cannot GET /api/cache/clear` (no SPA fallback; route removed in T04) |
| `GET /api/does-not-exist` | `404` | `Cannot GET /api/does-not-exist` (does not return SPA HTML) |

### Analytics Dashboard Status
- `count_pageviews` on `prj_BdAFlbqzwyVd0nk4a8KZi82APrQ4` returned **`400: web_analytics_not_enabled`** (`Web Analytics is not enabled for this project`), consistent with `get_project` returning `webAnalytics: { enabledAt: null, disabledAt: null }`.
- Project-level Web Analytics was **not** mutated during deployment to stay strictly within verification-only scope. Enable Web Analytics in the Vercel dashboard (project `baize-snooker-live-r6g` → Analytics) when ready to collect aggregate pageviews.

---

## 6. Limitations

1. **Web Analytics dashboard ingestion not yet enabled:** `@vercel/analytics` `<Analytics />` is built into the deployed JS bundle and `/_vercel/insights/script.js` returns `200 OK`, but project-level Web Analytics is not enabled yet (`web_analytics_not_enabled`).
2. **No unauthenticated browser rendering of the SSO-protected URL:** After hardening `ssoProtection.deploymentType` to `"all"`, all deployment URLs redirect (`302`) to Vercel SSO when accessed anonymously. Live interactive visual rendering was therefore verified via HTTP/bundle inspection rather than an unauthenticated headless browser session (full Stitch UI mobile/desktop visual evidence for identical commit `c98dc084447e44c781fc1c3df5514393a7bb4b33` is already recorded in [`16-t09-stitch-ui-modernization-evidence.md`](16-t09-stitch-ui-modernization-evidence.md)).
3. **Demo Mode only:** `SNOOKER_API_HEADER` is unset; live `api.snooker.org` mode was not configured or tested.
4. **No `POST /api/demo/tick` live probe:** `web_fetch_vercel_url` only executes `GET` requests, and the deployment is now SSO-protected against unauthenticated `curl`.
5. **Ephemeral serverless state:** Demo tick state and in-memory caches are per serverless instance.
6. **Hobby plan boundary:** Deployed on the existing `SNOW CLOAK` Hobby plan; no plan upgrade or paid add-ons enabled.

---

## 7. Boundary Compliance Checklist

- [x] Verified GitHub fork (`roshithragh-byte/baize-snooker-live-R6G`), branch (`main`), and exact SHA (`c98dc084447e44c781fc1c3df5514393a7bb4b33`)
- [x] Verified Vercel account (`roshithragh-byte`), team (`SNOW CLOAK` / `team_8CocDNOfVAUq0B6xBqh59F0L`), and Hobby plan before project creation
- [x] Created project `baize-snooker-live-r6g` connected only to the verified fork with production branch `main`
- [x] Demo Mode preserved (`SNOOKER_API_HEADER` and all env vars unset)
- [x] Access protection preserved and hardened (`ssoProtection: { enabled: true, deploymentType: "all" }`; all URLs return `302` unauthenticated)
- [x] Custom-domain assignment disabled (`autoAssignCustomDomains: false`; zero custom domains attached)
- [x] Zero plan upgrades or charges incurred
- [x] No application code or original repository `main` modified
- [x] Existing evidence history preserved on `evidence/baize-mobile-audit-20261227`
