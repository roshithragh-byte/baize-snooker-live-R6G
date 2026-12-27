# Baize Snooker Live — Audit Evidence Package

**Audit Type:** Audit-Only (no application source, configuration, or dependency changes)  
**Repository:** [roshithrg147/baize-snooker-live](https://github.com/roshithrg147/baize-snooker-live)  
**Base Branch / Commit:** `main` @ `8d31ab7b6005e26a1e3733da30807a61f6e80262`  
**Evidence Branch:** `evidence/baize-mobile-audit-20261227`  
**Execution Date:** 2026-12-27 (UTC)

## Contents

| File | Description |
| --- | --- |
| [00-executive-summary.md](00-executive-summary.md) | Overall verdict, counts by severity, top issues, release readiness, limitations |
| [01-repository-baseline.md](01-repository-baseline.md) | Git state, dependencies, file inventory, scripts, env vars (names only) |
| [02-architecture-overview.md](02-architecture-overview.md) | Frontend → Express proxy → `snooker.org` / Demo Mode data flow |
| [03-environment-and-execution.md](03-environment-and-execution.md) | Build, typecheck, lint, local server execution, and API probe results |
| [04-responsive-mobile-audit.md](04-responsive-mobile-audit.md) | Full 6-viewport audit (`320px`–`1440px`) + complete screenshot index |
| [05-functional-test-report.md](05-functional-test-report.md) | Workflow-by-workflow expected vs actual outcomes |
| [06-accessibility-audit.md](06-accessibility-audit.md) | Practical WCAG 2.2 AA audit (keyboard, focus, contrast, ARIA, touch targets) |
| [07-data-and-backend-audit.md](07-data-and-backend-audit.md) | Parsing, normalization, caching, polling, security & operational risks |
| [08-performance-and-resilience.md](08-performance-and-resilience.md) | Load timings, bundle sizes, API latency, simulated failure/offline tests |
| [09-product-and-ux-assessment.md](09-product-and-ux-assessment.md) | Evaluation as a mobile-first snooker companion |
| [10-findings-register.md](10-findings-register.md) | All 25 unique findings (`P0`–`P4`) with reproduction & evidence |
| [11-prioritised-remediation-roadmap.md](11-prioritised-remediation-roadmap.md) | Phased remediation plan with S/M/L complexity estimates & dependencies |
| [12-test-matrix.md](12-test-matrix.md) | Consolidated Pass / Fail / Not Tested matrix |
| [13-t06-rankings-mobile-evidence.md](13-t06-rankings-mobile-evidence.md) | T06 (`MOB-002`) rankings mobile remediation evidence pinned to `0eeac34` |
| [14-t07-vercel-demo-deployment-evidence.md](14-t07-vercel-demo-deployment-evidence.md) | T07 Baize Demo Mode Vercel deployment evidence pinned to `6e0d3e3` |
| [15-t08-vercel-web-analytics-evidence.md](15-t08-vercel-web-analytics-evidence.md) | T08 Vercel Web Analytics integration & deployment evidence pinned to `36e61e1` |
| [16-t09-stitch-ui-modernization-evidence.md](16-t09-stitch-ui-modernization-evidence.md) | T09 Stitch UI Modernization evidence & before/after renders pinned to `c98dc08` |
| [17-r6g-production-vercel-deployment-evidence.md](17-r6g-production-vercel-deployment-evidence.md) | Approved production Vercel deployment (`baize-snooker-live-r6g`) from fork `roshithragh-byte/baize-snooker-live-R6G` pinned to `c98dc08` |

## Raw Evidence

- `screenshots/` — 44 real headless Google Chrome renders across `320px/`, `360px/`, `390px/`, `430px/`, `tablet/`, and `desktop/`.
- `logs/` — `build.log`, `test.log`, `backend.log`, `frontend.log`, and `test-environment.md`.

## Key Disclaimer

- **Live `api.snooker.org` mode was NOT TESTED** because no approved `SNOOKER_API_HEADER` was configured in `.env`. All runtime browser tests exercised the local **Demo Mode** fixture provider through the real React frontend and Express backend proxy.
- **Full-page screenshot note:** Playwright `full_page=True` captures `position: fixed` bottom navigation at `1× viewport height` (mid-image on tall pages). This is a capture artifact and is **not** counted as an application layout bug.
