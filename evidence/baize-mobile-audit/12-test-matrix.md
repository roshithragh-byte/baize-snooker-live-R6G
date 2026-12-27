# 12 — Consolidated Test Matrix

| Category | Test Case | Mode | Result | Evidence / Finding |
| --- | --- | --- | --- | --- |
| Baseline | TypeScript check (`npm run typecheck`) | Local | **PASS** | `logs/test.log` |
| Baseline | Lint check (`npm run lint`) | Local | **PASS** | `logs/test.log` |
| Baseline | Production build (`npm run build`) | Local | **PASS** | `logs/build.log` |
| Baseline | Automated unit/integration tests | Local | **NOT TESTED** | No test script (`TEST-001`) |
| Backend | All 25+ API route probes | Demo Mode | **PASS (with defects)** | `03-environment-and-execution.md` (`SEC-001`, `DATA-002`) |
| Backend | `parseFrameScores()` edge cases | Compiled module | **FAIL** | Drops multi-break frames & misattributes trailing breaks (`DATA-001`) |
| Backend | 10 concurrent `GET /api/live` | Demo Mode | **PASS** | `285ms` total, 10/10 HTTP `200` |
| Backend | Live `api.snooker.org` requests & `403`/`429` retry | Live Mode | **NOT TESTED** | `SNOOKER_API_HEADER` unset |
| Responsive | `320 × 700` layout & overflow | Demo Mode | **FAIL** | Overflow on Upcoming/Results/Following; Rankings clipped (`MOB-001`, `MOB-002`) |
| Responsive | `360 × 800` layout & overflow | Demo Mode | **FAIL** | Overflow on Upcoming/Following; Rankings clipped (`MOB-001`, `MOB-002`) |
| Responsive | `390 × 844` layout & overflow | Demo Mode | **PASS (minor UX)** | `0px` overflow; Rankings names wrap (`MOB-002`), tall banner (`MOB-005`) |
| Responsive | `430 × 932` layout & overflow | Demo Mode | **PASS** | `0px` overflow |
| Responsive | `768 × 1024` tablet layout | Demo Mode | **WARN** | Uses mobile 1-col + bottom nav (`MOB-004`) |
| Responsive | `1440 × 900` desktop baseline | Demo Mode | **PASS** | `screenshots/desktop/01-live-today.png` |
| Functional | Live & Today feed + status chips | Demo Mode | **PASS** | `Live=2`, `On Break=1`, `All=6` |
| Functional | Simulate frame score update & flash | Demo Mode | **PASS** | `4–3 → 4–4`, `.score-updated` applied |
| Functional | Upcoming day grouping & local times | Demo Mode | **PASS** | `screenshots/390px/03-upcoming.png` |
| Functional | Results window selector (`0,1,2,3,7` days) | Demo Mode | **PASS** | `4, 8, 10, 11, 14` matches |
| Functional | Tournaments calendar & Scottish Open draw | Demo Mode | **PASS** | 5 rounds, 15 matches |
| Functional | Re-entering Tournaments tab resets view | Demo Mode | **FAIL** | Stays stuck on event detail (`FUNC-005`) |
| Functional | Rankings tabs & search | Demo Mode | **PASS** | `selby` → 1 row, empty → `No players matched` |
| Functional | Favorites add + persist after reload | Demo Mode | **PASS** | `baize:favMatches:v1` persisted |
| Functional | Clean first-visit Following empty state | Demo Mode | **FAIL** | Pre-follows `[5, 12]` when empty (`FUNC-004`) |
| Functional | Tour switching (`main`, `q`, `women`, `seniors`) | Demo Mode | **PASS** | All 4 tours updated cards & subtitle |
| Functional | MatchDrawer open / close / Escape / outside click | Demo Mode | **PASS** | Closed cleanly on all 3 |
| Functional | MatchDrawer browser Back button | Demo Mode | **FAIL** | Exited app to `about:blank` (`FUNC-002`) |
| Functional | MatchDrawer dynamic polling on status change | Source | **FAIL** | Uses `initialMatch.status` snapshot (`FUNC-001`) |
| Accessibility | Heading hierarchy & accessible names | Automated DOM | **PASS** | 1 `h1`/view, `0` missing names |
| Accessibility | Nested interactive controls | Automated DOM | **FAIL** | 6 violations per Live screen (`A11Y-002`) |
| Accessibility | Modal focus entry / trap / restore | Keyboard test | **FAIL** | Escapes dialog; drops to `BODY` (`A11Y-001`) |
| Accessibility | Colour contrast (`nav-badge` / `bottom-badge`) | Computed style | **FAIL** | `3.76:1` < `4.5:1` (`A11Y-003`) |
| Accessibility | Touch target size (`24px` WCAG 2.5.8) | Computed box | **FAIL** | `19px` & `15px` tall controls (`A11Y-003`) |
| Accessibility | `aria-live` score announcements | Automated DOM | **FAIL** | Placed on status strip clock (`A11Y-004`) |
| Accessibility | `200%` text zoom / real screen readers | Manual | **NOT TESTED** | No real assistive-tech device / separate zoom pass |
| Resilience | Slow network loading skeleton | Simulated | **PARTIAL PASS** | Skeleton works; chips show `0` (`MOB-006`) |
| Resilience | Empty API response | Simulated | **PASS (minor UX)** | Uses jargon, no CTA (`UX-003`) |
| Resilience | HTTP `500` API error | Simulated | **FAIL** | Shows alert + empty state, no Retry (`MOB-003`) |
| Resilience | Malformed HTML `200` response | Simulated | **FAIL** | Raw JSON parse error exposed (`FUNC-005`) |
| Resilience | Offline → Online recovery | Simulated | **PARTIAL PASS** | Retains 6 cards, recovers online; silent offline refresh |
| Performance | Lighthouse audit | CLI | **NOT TESTED** | Lighthouse CLI not installed |
