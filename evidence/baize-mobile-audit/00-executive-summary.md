# 00 — Executive Summary

## Overall Assessment

**Baize** is a visually polished, fast-loading Phase 1 snooker scores MVP with a cohesive dark baize-green broadcast aesthetic, clean TypeScript compilation, zero lint errors, and working local end-to-end flows in **Demo Mode**. However, it is **not ready for public/production release or narrow-mobile daily use** without addressing horizontal overflow/clipping at `320px–360px`, modal keyboard/ARIA defects, frame-score parsing bugs, and unauthenticated cache-bypass endpoints.

## Findings Summary by Severity

| Severity | Count | Description |
| --- | ---: | --- |
| **P0 — Critical** | 0 | No data corruption or active credential leak observed |
| **P1 — High** | 6 | `MOB-001`, `MOB-002`, `A11Y-001`, `A11Y-002`, `DATA-001`, `SEC-001` |
| **P2 — Medium** | 9 | `FUNC-001`–`FUNC-004`, `DATA-002`, `DATA-003`, `MOB-003`, `A11Y-003`, `A11Y-004` |
| **P3 — Low** | 7 | `MOB-004`–`MOB-006`, `FUNC-005`, `PERF-001`, `SEC-002`, `TEST-001` |
| **P4 — Enhancement** | 3 | `UX-001`–`UX-003` |
| **Total** | **25** | Verified without modifying application source code |

## Critical Issues (P0)

None identified in the current local Demo Mode configuration.

## Top 5 Mobile UX Problems

1. **`MOB-001` (P1) — Horizontal overflow & clipped match cards at `320px` and `360px`:** On `Upcoming` (`46px` overflow at `320px`, `6px` at `360px`) and `Following` (`46px` at `320px`, `6px` at `360px`), long `eventShortName · roundName` headers slice the time badge in half off-screen (`screenshots/320px/03-upcoming.png`).
2. **`MOB-002` (P1) — Rankings `Follow` column clipped & `Move` deltas hidden on mobile:** `.table-card { overflow: hidden }` cuts off the entire `Follow` column at `320px` (125 clipped elements) and `360px` (53 clipped elements), while `.hide-sm` removes rank movement deltas across all viewports ≤ `820px` (`screenshots/320px/07-rankings.png`).
3. **`MOB-003` (P2) — Error state shows contradictory empty state without Retry:** On HTTP `500`, users see both an error banner and `"No matches in this filter — ±147 minute window"`, with no retry CTA (`screenshots/390px/10-error-state-simulated.png`).
4. **`MOB-005` (P3) — Demo banner eats above-the-fold phone height:** On `320px–390px`, the stacked banner pushes the first live match card far down the viewport (~118px banner height).
5. **`MOB-004` (P3) — Tablet (`768×1024`) locked to mobile single-column layout:** `@media (max-width: 820px)` forces bottom navigation and single-column cards on iPad/tablet portrait (`screenshots/tablet/01-live-today.png`).

## Top 5 Functional / Reliability Problems

1. **`DATA-001` (P1) — Frame-score parser drops multi-break frames & misattributes trailing breaks:** `62(50,62)-12` is silently dropped, and `68-24 (51)` assigns Player 1's break to Player 2 (`server/frameParser.ts:17-35`).
2. **`SEC-001` (P1) — Unauthenticated cache-clear & cache-bypass routes:** `POST /api/cache/clear` is exposed even in live mode; `?force=1` and hardcoded `force=true` in `getMatch()` bypass upstream TTL protection.
3. **`FUNC-001` (P2) — `MatchDrawer` polls using initial `status` snapshot:** Uses `initialMatch.status === 1`, so upcoming→live transitions never start polling and live→finished never stop (`src/components/MatchDrawer.tsx:31`).
4. **`FUNC-002` (P2) — No URL/history routing:** Pressing browser Back while `MatchDrawer` is open navigates away to `about:blank` instead of closing the drawer.
5. **`DATA-002` / `DATA-003` (P2) — Silent invalid inputs, `200 OK` on missing event, double retry sleep, and capped ID resolution:** Missing events return `200` with `event: null`; `normalizeMatches()` silently stops after 8 events / 12 players; `403`/`429` sleeps twice per attempt.

## Accessibility Concerns

- **`A11Y-001` (P1):** `MatchDrawer` does not move focus inside the dialog, trap `Tab`, or restore focus on `Escape` (fails WCAG 2.2 AA `2.4.3`, `2.1.2`).
- **`A11Y-002` (P1):** Every `MatchCard` nests `<button class="star-btn">` inside `<article role="button" tabIndex="0">` (`4.1.2`).
- **`A11Y-003` (P2):** Live badge white text on `#ef4444` measures `3.76:1` (fails `1.4.3` AA `4.5:1` for `10–10.5px` text), and multiple controls fall under `24px` (`2.5.8`) or `44px`.
- **`A11Y-004` (P2):** `aria-live="polite"` wraps the clock-ticking status banner instead of score updates.

## Release Readiness Verdict

**Verdict: NO-GO for public release · CONDITIONAL GO for local personal demo only.**  
Before using publicly or deploying with a live `X-Requested-By` header, resolve all **6 P1 findings**, add `TEST-001` unit tests for `frameParser` and `snookerClient`, and validate live upstream payloads against `api.snooker.org`.

## Recommended Remediation Order

1. **Fix data & security blockers first:** `DATA-001`, `SEC-001`, `DATA-002`, `DATA-003`.
2. **Fix mobile layout & clipping:** `MOB-001`, `MOB-002`, `MOB-003`, `MOB-004`.
3. **Fix accessibility blockers:** `A11Y-001`, `A11Y-002`, `A11Y-003`, `A11Y-004`.
4. **Fix drawer/state/navigation:** `FUNC-001`, `FUNC-002`, `FUNC-003`, `FUNC-004`, `FUNC-005`.
5. **Performance, hygiene & tests:** `TEST-001`, `PERF-001`, `SEC-002`, `MOB-005`, `MOB-006`.
6. **Product enhancements (post-stability):** `UX-001`, `UX-002`, `UX-003`.

## Testing Limitations

- **Live `api.snooker.org` upstream:** **NOT TESTED** (no approved `SNOOKER_API_HEADER` available).
- **Automated unit/E2E suite:** **NOT TESTED** (no test script/framework exists in repo).
- **Lighthouse / axe-core / pa11y CLI:** **NOT TESTED** (not installed; no new dependencies added per audit rules).
- **Physical mobile devices / iOS Safari safe-area / real screen readers (VoiceOver/TalkBack):** **NOT TESTED** (audit used headless Google Chrome 158 via Playwright).
- **Live upstream rate-limit (`403`/`429`) and real match-status transitions (`0→1→3`):** **NOT TESTED** against upstream; `0/1` simulated frame progression (`4–3 → 4–4`) was verified in Demo Mode.
