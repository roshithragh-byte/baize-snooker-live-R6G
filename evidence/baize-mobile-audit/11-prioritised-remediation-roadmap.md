# 11 — Prioritised Remediation Roadmap

**Status:** Proposal only — no fixes have been implemented during this audit.  
**Complexity:** **S** (< 0.5 day) · **M** (0.5–2 days) · **L** (2+ days)

## Phase 1 — P0 / P1: Must Fix Before Public Release

| Priority | Finding ID | Remediation Task | Complexity | Dependencies |
| --- | --- | --- | :---: | --- |
| 1 | `DATA-001` | Rewrite `parseFrameScores()` to split outside parentheses, handle multi-break lists, and attribute trailing breaks to frame winner; add fixture tests | S | None |
| 2 | `SEC-001` | Gate `POST /api/cache/clear` to dev/admin, remove/cooldown public `?force=1`, and cache `getMatch()` with `TTL.LIVE` | S | None |
| 3 | `MOB-001` | Fix `MatchCard` metadata overflow/truncation at `320px–360px` (`min-width: 0`, wrap/truncate `eventShortName · roundName`) | S | None |
| 4 | `MOB-002` | Build compact mobile row layout for `RankingsView` (`≤ 640px`) preserving position, movement delta, player name, earnings, and follow button | M | None |
| 5 | `A11Y-002` | Refactor `MatchCard` DOM to eliminate nested interactive button inside `role="button"` | S | None |
| 6 | `A11Y-001` | Add focus entry, focus trap (`inert` on background / `<dialog>`), and focus restoration to `MatchDrawer` | M | `A11Y-002` (clean trigger element ref) |

## Phase 2 — P2: Should Fix in Next Iteration

| Priority | Finding ID | Remediation Task | Complexity | Dependencies |
| --- | --- | --- | :---: | --- |
| 7 | `FUNC-001` | Update `MatchDrawer` `refetchInterval` callback to read latest `query.state.data?.data?.status` + pause when hidden | S | None |
| 8 | `DATA-002` | Return `404` on unknown event IDs, validate query enums strictly, fix demo `days` filter cutoff | S | None |
| 9 | `DATA-003` | Eliminate double backoff sleep, log caught errors, bound cache Maps, and batch/notify capped enrichment | M | None |
| 10 | `MOB-003` | Replace contradictory error + empty state with dedicated error panel & `Retry` button | S | None |
| 11 | `A11Y-003` | Darken `.nav-badge`/`.bottom-badge` red to meet `4.5:1` contrast; increase touch targets (`≥ 24px` min, `44px` mobile target) | S | `MOB-001`, `MOB-002` |
| 12 | `A11Y-004` | Move `aria-live="polite"` off status strip onto a dedicated score-change announcer | S | None |
| 13 | `FUNC-002` | Add hash or History API routing for tabs, event draw, and open `MatchDrawer` so Back works naturally | M | `A11Y-001` |
| 14 | `FUNC-003` | Wire polite manual refresh and add `try/catch` error UI to `handleSimulateTick` | S | `SEC-001` |
| 15 | `FUNC-004` | Default followed players to `[]` with starter chips; make `Following` cross-tour | M | None |

## Phase 3 — P3: Minor Improvements & Hygiene

| Priority | Finding ID | Remediation Task | Complexity | Dependencies |
| --- | --- | --- | :---: | --- |
| 16 | `TEST-001` | Add automated tests (`node --test` / Vitest) for `frameParser`, `snookerClient`, and Playwright smoke tests | M | `DATA-001`, `DATA-002` |
| 17 | `MOB-004` | Adjust mobile breakpoint (`820px → 640px`) so `768px` tablet gets 2-column grid | S | `MOB-002` |
| 18 | `MOB-005` | Compact mobile Demo Mode status banner (`≤ 44px`) | S | None |
| 19 | `MOB-006` | Hide `0` counts in filter chips during initial loading skeleton | S | None |
| 20 | `FUNC-005` | Reset `selectedEventId` on top-nav click, handle HTML error bodies cleanly, remove `'Cue'` fallback | S | `FUNC-002` |
| 21 | `PERF-001` | Lazy-fetch inactive tabs, isolate `clockTick` leaf component, delete unused Vite template files (`icons.svg`, `App.css`, `src/assets/*`) | S | `FUNC-004` |
| 22 | `SEC-002` | Restrict CORS via env allowlist, add security headers & request logging, add `prefers-reduced-motion: reduce` | S | None |

## Phase 4 — P4: Product Differentiation Opportunities

| Priority | Finding ID | Opportunity | Complexity | Dependencies |
| --- | --- | --- | :---: | --- |
| 23 | `UX-001` | Live frame-progress pip bar & compact 2-column break tiles inside `MatchDrawer` | S | `MOB-001` |
| 24 | `UX-003` | Friendly empty-state copy with `View Upcoming`/`Results` CTAs & `.ics` session export | M | None |
| 25 | `UX-002` | Player Profile (`?p=`, `t=8`) & Head-to-Head comparison (`?p1=&p2=`) | L | Live `X-Requested-By` header validation |
