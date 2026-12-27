# 10 — Findings Register

**Total Findings: 25** (`P0: 0` · `P1: 6` · `P2: 9` · `P3: 7` · `P4: 3`)

---

## P1 — High (6)

### `MOB-001` — Horizontal overflow & clipped match cards on `320px` and `360px` viewports
- **Severity:** P1 · **Category:** Responsive Mobile · **Confidence:** High · **Verification:** Reproduced in running app
- **Affected:** `src/components/MatchCard.tsx`, `src/index.css` (`.match-card-top`, `.match-round-meta`)
- **Description:** On `Upcoming`, `Following`, and `Results`, long `eventShortName · roundName` strings combined with `BO11`, `Table 1`, and the start time force match cards wider than narrow mobile viewports.
- **Expected:** Zero horizontal overflow across `320px–1440px`; metadata wraps or truncates cleanly inside card bounds.
- **Actual:** `320px`: Upcoming `46px` overflow (96 els), Following `46px` (84 els), Results `13px` (3 els). `360px`: Upcoming `6px`, Following `6px`.
- **Repro:** Open `http://localhost:5173` at `320×700` → click `Upcoming` or `Following`.
- **Evidence:** `screenshots/320px/03-upcoming.png`, `screenshots/320px/08-following.png`, `screenshots/360px/08-following.png`.
- **User Impact:** Time badges are sliced off-screen on small phones and horizontal scrolling breaks reading comfort.
- **Recommended Correction:** Add `min-width: 0` to `.match-card` grid/flex items and `.match-card-top`, enable `flex-wrap` or truncate `.match-round-name` cleanly before `status-badge`.

### `MOB-002` — Rankings `Follow` column clipped & `Move` deltas hidden on mobile
- **Severity:** P1 · **Category:** Responsive Mobile · **Confidence:** High · **Verification:** Reproduced in running app
- **Affected:** `src/components/RankingsView.tsx`, `src/index.css` (`.table-card`, `.rankings-table`, `.hide-sm`)
- **Description:** `.table-card { overflow: hidden }` masks document overflow while clipping the right-hand `Follow` column off-screen at `320px` and `360px`; `.hide-sm` hides ranking movement deltas for all viewports ≤ `820px`.
- **Expected:** Position, movement, player name, earnings, and follow star remain accessible at `320px–768px` without clipping or awkward wrapping.
- **Actual:** `125` clipped elements at `320px` and `53` at `360px` (entire `Follow` column cut off at `320px`); player names wrap onto 2 lines even at `390px`.
- **Repro:** Open Rankings at `320×700` or `360×800`.
- **Evidence:** `screenshots/320px/07-rankings.png`, `screenshots/360px/07-rankings.png`, `screenshots/390px/07-rankings.png`.
- **User Impact:** Users on narrow phones cannot follow players from Rankings and lose rank movement context on mobile/tablet.
- **Recommended Correction:** Switch Rankings to a compact mobile card/row layout below `640px` showing `#Pos (▲2) · Flag Name · £Earnings · ★`, and use `overflow-x: auto` only as a fallback.

### `A11Y-001` — `MatchDrawer` lacks focus entry, focus trap, and focus restoration
- **Severity:** P1 · **Category:** Accessibility (WCAG 2.2 AA `2.4.3`, `2.1.2`) · **Confidence:** High · **Verification:** Reproduced in running app
- **Affected:** `src/components/MatchDrawer.tsx`
- **Description:** Although `#match-drawer-backdrop` sets `role="dialog" aria-modal="true"`, opening the drawer leaves focus on the underlying card; pressing `Tab` cycles background cards behind the overlay; pressing `Escape` drops focus to `BODY`.
- **Expected:** Focus moves to drawer header/close button on open, traps inside drawer until closed, and returns to the trigger card on close.
- **Actual:** `focused_on_open: "match-card-2401-14-1"`, `focus_escaped_dialog_on_tab: true`, `focused_after_escape: "BODY"`.
- **Repro:** Focus `#match-card-2401-14-1` → `Enter` → `Tab` repeatedly → `Escape`.
- **Evidence:** `06-accessibility-audit.md` keyboard trail log.
- **User Impact:** Keyboard and screen-reader users get lost behind the modal backdrop.
- **Recommended Correction:** Move focus to `#btn-close-drawer` on mount, implement a proper focus trap (or native `<dialog>` / `inert` on `<main>`/`<header>`), and store/restore `document.activeElement` on unmount.

### `A11Y-002` — Nested interactive controls on every `MatchCard`
- **Severity:** P1 · **Category:** Accessibility (WCAG 2.2 AA `4.1.2`) · **Confidence:** High · **Verification:** Reproduced in running app
- **Affected:** `src/components/MatchCard.tsx`
- **Description:** `<button className="star-btn">` is nested inside `<article role="button" tabIndex={0}>`.
- **Expected:** No interactive descendant inside an element with `role="button"`.
- **Actual:** `nestedInteractiveCount: 6` on Live & Today across every viewport.
- **Repro:** Inspect DOM on Live & Today (`article.match-card button.star-btn`).
- **Evidence:** Playwright DOM audit (`06-accessibility-audit.md`).
- **User Impact:** Assistive technology may announce conflicting roles or swallow the favorite button action.
- **Recommended Correction:** Render a plain `<article>` container with a primary full-card `<button>` (or stretched link) sibling to the `.star-btn` `<button>` (using CSS positioning).

### `DATA-001` — `parseFrameScores()` drops multi-break frames and misattributes trailing breaks
- **Severity:** P1 · **Category:** Data Correctness · **Confidence:** High · **Verification:** Reproduced via Node probe on `dist-server/frameParser.js`
- **Affected:** `server/frameParser.ts:17-35`
- **Description:** Splitting on `/[,;]+/` breaks inside parenthesised multi-break notations like `62(50,62)-12`, dropping the frame entirely. Separately, `"68-24 (51)"` matches the trailing `(51)` into capture group 4 (`break2`), assigning Player 1's winning break to Player 2.
- **Expected:** All valid frame segments preserved; trailing break attributed to the frame winner (or unattributed if ambiguous).
- **Actual:** `"147(147)-0, 62(50,62)-12"` returned only Frame 1; `"68-24 (51); 0-112 (112); 71-5"` returned `break2: 51` on Frame 1 (`score1=68, score2=24`).
- **Repro:** Call `parseFrameScores()` on those two strings against `dist-server/frameParser.js`.
- **Evidence:** `07-data-and-backend-audit.md`.
- **User Impact:** Silent frame loss and factually wrong break statistics shown to users once connected to real `api.snooker.org` data.
- **Recommended Correction:** Split on delimiters **outside parentheses**, support multi-break lists inside `(...)`, handle trailing single-break attribution against frame winner, and add unit tests covering real snooker.org formats.

### `SEC-001` — Unauthenticated cache-clear and cache-bypass endpoints in live mode
- **Severity:** P1 · **Category:** Security / Reliability · **Confidence:** High · **Verification:** Runtime verified (`POST /api/cache/clear`) + source inspection (`?force=1`, `getMatch`)
- **Affected:** `server/index.ts:42-74`, `server/snookerClient.ts:591`
- **Description:** `POST /api/cache/clear` is callable by anyone with no auth or `isLiveMode()` guard. `?force=1` bypasses server cache on `/api/live`, `/api/upcoming`, `/api/results`. `getMatch()` hardcodes `force=true` on every call.
- **Expected:** Cache-clearing restricted to local/admin/dev mode; client requests respect short server TTLs so upstream `api.snooker.org` is protected.
- **Actual:** `POST /api/cache/clear` returned `HTTP 200 {"ok":true}` with no auth.
- **Repro:** Send `POST http://localhost:3001/api/cache/clear` or `GET /api/live?force=1`.
- **Evidence:** `03-environment-and-execution.md`, `server/index.ts:42-74`, `server/snookerClient.ts:591`.
- **User Impact:** If hosted publicly, any caller can wipe caches and trigger upstream `403`/ban from `snooker.org`.
- **Recommended Correction:** Guard `/api/cache/clear` behind `!isLiveMode()` or admin token, remove public `?force=1` (or enforce cooldown), and change `getMatch()` to use `TTL.LIVE` cache instead of hardcoded `true`.

---

## P2 — Medium (9)

### `FUNC-001` — `MatchDrawer` polls using initial `status` snapshot
- **Severity:** P2 · **Category:** Functional / Polling · **Confidence:** High · **Verification:** Source inspection
- **Affected:** `src/components/MatchDrawer.tsx:31`
- **Description:** `refetchInterval: initialMatch.status === 1 ? 35_000 : false` ignores updated status from `query.state.data`.
- **Expected:** Polling starts automatically when an upcoming match goes live and stops when a live match finishes.
- **Actual:** Polling decision stays frozen to the status at drawer open time.
- **Repro:** Source inspection; live transition could not be executed without upstream feed.
- **Evidence:** `07-data-and-backend-audit.md`.
- **User Impact:** Stale scores on upcoming→live transitions; wasted upstream requests after a match ends.
- **Recommended Correction:** Pass callback `(query) => (query.state.data?.data?.status ?? initialMatch.status) === 1 ? 35_000 : false` plus `refetchIntervalInBackground: false`.

### `FUNC-002` — No URL routing or History integration (Back exits app)
- **Severity:** P2 · **Category:** Functional / Navigation · **Confidence:** High · **Verification:** Reproduced in running app
- **Affected:** `src/App.tsx`
- **Description:** App navigation lives strictly in React state with no History API or hash/path routing.
- **Expected:** Browser/Android Back closes `MatchDrawer` or returns from tournament draw to calendar.
- **Actual:** Pressing browser Back with `MatchDrawer` open navigated to `about:blank`.
- **Repro:** Open `MatchDrawer` → trigger browser Back.
- **Evidence:** Playwright test log (`url_after_back: "about:blank"`).
- **User Impact:** Major friction for mobile users accustomed to gesture Back navigation.
- **Recommended Correction:** Sync active tab, `selectedEventId`, and `selectedMatch` key with URL hash/path or `history.pushState` + `popstate`.

### `FUNC-003` — Manual Refresh does not bypass server cache; `handleSimulateTick` lacks error handling
- **Severity:** P2 · **Category:** Functional / Reliability · **Confidence:** High · **Verification:** Source inspection
- **Affected:** `src/App.tsx:104-125`
- **Description:** `handleRefresh()` calls `refetch()` without requesting fresh data (subject to server cooldown/TTL), and `handleSimulateTick()` has no `catch` block to surface failures.
- **Expected:** Manual Refresh respects a polite server refresh window while actually updating stale views; demo tick errors show user feedback.
- **Actual:** Unhandled promise rejection if `/api/demo/tick` fails.
- **Repro:** Inspect `src/App.tsx:104-125`.
- **Evidence:** Source inspection.
- **User Impact:** Confusing refresh behaviour in live mode and silent failure states.
- **Recommended Correction:** Add `try/catch` error toast in `handleSimulateTick()` and handle rate-limited/cached refresh timestamps clearly.

### `FUNC-004` — Hardcoded default followed players `[5, 12]` & tour-scoped Following feed
- **Severity:** P2 · **Category:** Functional / State · **Confidence:** High · **Verification:** Reproduced (`localStorage` defaults) + source inspection (cross-tour scope)
- **Affected:** `src/storage.ts:7`, `src/App.tsx:141`
- **Description:** Brand-new users with empty `localStorage` automatically follow Judd Trump (`5`) and Ronnie O'Sullivan (`12`). Additionally, `Following` reads only `liveMatches + upcomingMatches + resultMatches` for the active `tour`.
- **Expected:** Empty state on first visit (or explicit opt-in starter chips), and followed players visible across all tours.
- **Actual:** `initial_local_storage` was `null`, yet 2 chips and 7 matches rendered.
- **Repro:** Open app in clean browser context → open `Following`.
- **Evidence:** `screenshots/390px/08-following.png`, Playwright log.
- **User Impact:** Misleads new users and hides followed Women/Q/Seniors players when viewing Main Tour.
- **Recommended Correction:** Default `loadFavoritePlayers()` to `[]` (offer quick-add suggestion chips in empty state) and fetch followed-player fixtures across tours or tag favourites with their tour.

### `DATA-002` — Missing event returns `200 OK`, silent query coercion, and `days=7` demo leak
- **Severity:** P2 · **Category:** Backend API Semantics · **Confidence:** High · **Verification:** Reproduced via API probe
- **Affected:** `server/index.ts:112-125`, `server/snookerClient.ts:537-553`
- **Description:** `GET /api/events/999999` returns `200` with `event: null`. Invalid `tour`/`type` silently default to `main`/`MoneyRankings`. In demo mode `days=99` clamps to `7` yet hits a `30`-day cutoff (`14` matches).
- **Expected:** Return `404` for unknown event ID, `400` or explicit warning metadata for invalid enum values, and accurate day filtering.
- **Actual:** `HTTP 200` on missing event and invalid enums.
- **Repro:** `GET /api/events/999999`, `GET /api/live?tour=invalid`, `GET /api/results?days=99`.
- **Evidence:** `03-environment-and-execution.md`.
- **User Impact:** Harder debugging and misleading API responses.
- **Recommended Correction:** Return `404` when `!rawEvent`, validate query enums explicitly, and align demo `days` filter with `clampedDays`.

### `DATA-003` — Double backoff sleep, empty `catch` blocks, capped ID enrichment, unbounded Maps
- **Severity:** P2 · **Category:** Backend Reliability · **Confidence:** High · **Verification:** Source inspection
- **Affected:** `server/snookerClient.ts:137-162, 252-458, 380-401`
- **Description:** `403`/`429` sleeps twice per retry attempt; 7 empty `catch {}` blocks suppress errors silently; `normalizeMatches()` stops enriching after 8 events / 12 players leaving `Event #ID`/`Player #ID`; in-memory Maps lack eviction bounds.
- **Expected:** Single bounded retry backoff, structured warning logs, background/batched resolution, and bounded LRU/TTL cleanup.
- **Actual:** Potential ~11.6s stall, silent partial data, and unbounded heap growth.
- **Repro:** Source inspection of `server/snookerClient.ts`.
- **Evidence:** `07-data-and-backend-audit.md`.
- **User Impact:** Slow error recovery and raw `#ID` labels on busy tournament days in live mode.
- **Recommended Correction:** `continue` after `403`/`429` sleep (no double sleep), log upstream errors, add periodic cache pruning, and expose partial-resolution status in `meta`.

### `MOB-003` — Error state displays contradictory empty state below alert with no Retry button
- **Severity:** P2 · **Category:** Mobile UX / Error Handling · **Confidence:** High · **Verification:** Reproduced via simulated HTTP `500`
- **Affected:** `src/components/LiveView.tsx`, `src/components/TournamentsView.tsx`, `src/components/RankingsView.tsx`
- **Description:** On query failure when data array is empty, both `.error-banner` AND `.empty-state` render simultaneously, telling the user `"No matches in this filter — ±147 minute window"`, with no Retry button.
- **Expected:** Clear error state replacing the empty state, plus a one-tap `Retry` action.
- **Actual:** Both banner and empty state rendered; no Retry control inside the alert.
- **Repro:** Intercept `/api/live` with HTTP `500` at `390×844`.
- **Evidence:** `screenshots/390px/10-error-state-simulated.png`.
- **User Impact:** Users think there are no matches instead of a temporary outage, and have no obvious tap target to recover.
- **Recommended Correction:** Render a dedicated error block with a `Retry` button when `error && items.length === 0`.

### `A11Y-003` — Live badge contrast fail (`3.76:1`) and undersized touch targets
- **Severity:** P2 · **Category:** Accessibility (WCAG 2.2 AA `1.4.3`, `2.5.8`) · **Confidence:** High · **Verification:** Reproduced in running app
- **Affected:** `src/index.css` (`.nav-badge`, `.bottom-badge`, `.group-title-btn`, `footer a`, `.star-btn`, `.tour-select`, `.chip`)
- **Description:** White `#ffffff` on `#ef4444` is `3.76:1` (fails `4.5:1` for `10px–10.5px` text). `.group-title-btn` (`19px` tall) and footer `snooker.org` link (`15px` tall) fall below WCAG `2.5.8` minimum `24×24px`. `20–40` controls on mobile are under `44×44px`.
- **Expected:** ≥ `4.5:1` contrast for small text and ≥ `24×24px` (ideally `44×44px` on mobile) interactive hit areas.
- **Actual:** Contrast `3.76:1`; height `15px–19px` on text links/headings.
- **Repro:** Run computed contrast and bounding-box script at `320×700`.
- **Evidence:** `06-accessibility-audit.md`.
- **User Impact:** Hard to read live badge counts and easy to miss-tap controls on phones.
- **Recommended Correction:** Darken badge background to `#dc2626` (`4.83:1`) or `#b91c1c` (`6.47:1`), bump minimum badge font to `11px`, and expand hit-area padding on `.group-title-btn`, `.star-btn`, `.tour-select`, `.seg-btn`, `.chip`, and footer link.

### `A11Y-004` — Misplaced `aria-live="polite"` re-announces status strip clock ticks
- **Severity:** P2 · **Category:** Accessibility (WCAG 2.2 AA `4.1.3`) · **Confidence:** High · **Verification:** Reproduced in DOM audit + source inspection
- **Affected:** `src/App.tsx:35-38, 164`
- **Description:** `role="status" aria-live="polite"` wraps the status strip (which updates `"updated Xs ago"` every 15s), while score changes have no live region announcement.
- **Expected:** Screen readers hear meaningful score updates, not noisy clock ticks.
- **Actual:** Only `.status-strip` has `aria-live`.
- **Repro:** Inspect `[aria-live]` elements on Live & Today.
- **Evidence:** `06-accessibility-audit.md`.
- **User Impact:** Noisy or missing live match announcements for screen-reader users.
- **Recommended Correction:** Remove `aria-live` from the clock-updating strip and add a dedicated visually hidden `aria-live="polite"` announcer triggered only when a followed/live match score changes.

---

## P3 — Low (7)

### `MOB-004` — Tablet (`768 × 1024`) locked to mobile 1-column layout & bottom nav
- **Severity:** P3 · **Category:** Responsive Layout · **Confidence:** High · **Verification:** Reproduced in running app
- **Affected:** `src/index.css` (`@media (max-width: 820px)`)
- **Description:** Standard tablet portrait (`768px`) falls under the `820px` breakpoint, hiding desktop pill nav and collapsing 2-column match/event grids into a wide single column.
- **Expected:** Tablet portrait uses a 2-column card grid and top/compact nav.
- **Actual:** Mobile bottom nav and single-column cards at `768px`.
- **Repro:** Open app at `768 × 1024`.
- **Evidence:** `screenshots/tablet/01-live-today.png`.
- **User Impact:** Wasted space and excessive scrolling on tablets.
- **Recommended Correction:** Lower grid collapse / mobile nav breakpoint from `820px` to `640px`–`720px`.

### `MOB-005` — Tall mobile Demo Mode banner pushes live scores below the fold
- **Severity:** P3 · **Category:** Mobile Layout · **Confidence:** High · **Verification:** Reproduced in running app
- **Affected:** `src/App.tsx`, `src/index.css` (`.status-strip`)
- **Description:** At `320px–390px`, the stacked `DEMO MODE` banner consumes ~118px before the page heading, limiting above-the-fold match visibility.
- **Expected:** Compact single-row status strip (`≤ 44px`).
- **Actual:** 4 stacked lines (`DEMO MODE`, 2-line `.env` hint, `Simulate frame` button).
- **Repro:** Open app at `320×700` or `390×844`.
- **Evidence:** `screenshots/320px/01-live-today.png`, `screenshots/390px/09-empty-state-simulated.png`.
- **User Impact:** Slower glanceability during short mobile checks.
- **Recommended Correction:** Compact banner on mobile (short copy `"Demo data"` + inline `Simulate` pill; keep `.env` hint in tooltip/expandable info).

### `MOB-006` — Loading skeleton displays misleading `0` counts in filter chips
- **Severity:** P3 · **Category:** Mobile UX · **Confidence:** High · **Verification:** Reproduced (simulated `1.5s` delay)
- **Affected:** `src/components/LiveView.tsx`
- **Description:** While `isLoading` is true, status chips render `All 0`, `Live 0`, `On Break 0`, `Starting Soon 0`, `Finished 0`.
- **Expected:** Omit counts or show `–` until initial load resolves.
- **Actual:** All chips briefly flash `0`.
- **Repro:** Delay `/api/live` by `1.5s` and capture loading state.
- **Evidence:** `screenshots/390px/11-loading-skeleton-simulated.png`.
- **User Impact:** Momentarily looks like no live matches exist.
- **Recommended Correction:** Hide `.chip-count` (or render `–`) when `isLoading`.

### `FUNC-005` — Stale `selectedEventId`, preserved `statusFilter`, raw JSON parse error, & `'Cue'` TBD fallback
- **Severity:** P3 · **Category:** Functional Polish · **Confidence:** High · **Verification:** Reproduced (`selectedEventId`, `statusFilter`, malformed JSON) + source (`'Cue'`)
- **Affected:** `src/App.tsx:133-139`, `src/components/LiveView.tsx`, `src/api.ts:6`, `src/components/MatchDrawer.tsx:125,163`
- **Description:** Re-entering `Tournaments` stays on `Scottish Open 2026` instead of returning to calendar; switching `Live & Today` → `Upcoming` → `Live & Today` silently keeps `Live` chip selected; HTML `502` exposes raw `Unexpected token '<'` error; missing nationality flag in `MatchDrawer` falls back to literal text `'Cue'`.
- **Expected:** Predictable tab reset, friendly HTTP/parse error message, and clean blank/icon fallback for TBD players.
- **Actual:** As observed above.
- **Repro:** Navigate `Tournaments → Scottish Open → Scores → Tournaments`; intercept `/api/live` with HTML body.
- **Evidence:** Playwright log (`05-functional-test-report.md`, `08-performance-and-resilience.md`).
- **User Impact:** Minor confusion and rough edges.
- **Recommended Correction:** Reset `selectedEventId` on top-nav `Tournaments` click, check `content-type` before `res.json()`, and remove `'Cue'` fallback text.

### `PERF-001` — Eager 5-endpoint initial fetch, root `15s` timer re-render, and unused Vite template files
- **Severity:** P3 · **Category:** Performance & Hygiene · **Confidence:** High · **Verification:** Reproduced (`5` eager API calls, `dist/icons.svg`) + source (`clockTick`)
- **Affected:** `src/App.tsx:35-74`, `src/App.css`, `src/assets/*`, `public/icons.svg`
- **Description:** Initial load eagerly calls `/api/status`, `/api/live`, `/api/upcoming`, `/api/results`, and `/api/rankings` even before opening those tabs; `setClockTick` re-renders root `App` every 15s; unused Vite template assets (`icons.svg`, `App.css`, `hero.png`, etc.) remain in repo and `dist/`.
- **Expected:** Lazy-fetch inactive tabs (`enabled: activeTab === ...`), isolate clock timer into a leaf component, remove unused template files.
- **Actual:** 5 requests fired upfront; 5 KB `icons.svg` copied to `dist/`.
- **Repro:** Inspect ResourceTiming on landing load and `ls dist/`.
- **Evidence:** `08-performance-and-resilience.md`, `logs/build.log`.
- **User Impact:** Unnecessary upstream load on cold start in live mode.
- **Recommended Correction:** Gate `upcomingQuery`, `resultsQuery`, `rankingsPreviewQuery` on active view/favorites; move `clockTick` into `<UpdatedAt />`; delete unused Vite template assets.

### `SEC-002` — Unrestricted `cors()`, missing security headers, and missing `prefers-reduced-motion`
- **Severity:** P3 · **Category:** Security / Hardening · **Confidence:** High · **Verification:** Reproduced (`Access-Control-Allow-Origin: *`) + source inspection
- **Affected:** `server/index.ts:15`, `src/index.css`
- **Description:** Express uses wildcard `cors()` with no origin allowlist, no `helmet`/security headers, and no structured request logging. CSS lacks `@media (prefers-reduced-motion: reduce)` for pulsing/flashing animations.
- **Expected:** Same-origin or allowlisted CORS in production, baseline security headers, and reduced-motion respect.
- **Actual:** `Access-Control-Allow-Origin: *` returned on `/api/events`.
- **Repro:** `curl -D - -H "Origin: http://localhost:3001" http://localhost:3001/api/events?tour=main`.
- **Evidence:** `07-data-and-backend-audit.md`, `06-accessibility-audit.md`.
- **User Impact:** Overly permissive cross-origin access if hosted publicly; motion sensitivity gap.
- **Recommended Correction:** Restrict CORS via `ALLOWED_ORIGIN` env var, add security headers + lightweight request logging, and add `prefers-reduced-motion: reduce` CSS block.

### `TEST-001` — No automated unit, integration, or E2E test suite
- **Severity:** P3 · **Category:** Quality / Maintainability · **Confidence:** High · **Verification:** Confirmed in `package.json` and `git ls-files`
- **Affected:** `package.json`
- **Description:** Zero test files and no `"test"` script exist; critical logic (`parseFrameScores`, `SnookerService` retries/caching, `MatchDrawer` focus/polling) has no regression safety net.
- **Expected:** Automated tests runnable via `npm test` covering parser, API adapter, and critical UI flows.
- **Actual:** `has test script: false`.
- **Repro:** Inspect `package.json` (`logs/test.log`).
- **Evidence:** `logs/test.log`.
- **User Impact:** Regressions like `DATA-001` and `FUNC-001` go undetected during changes.
- **Recommended Correction:** Add Node native test runner (`node --test`) or Vitest for `frameParser` / `snookerClient` plus minimal Playwright smoke tests.

---

## P4 — Enhancement (3)

### `UX-001` — Compact mobile frame-progress bar & tighter `MatchDrawer` info layout
- **Severity:** P4 · **Category:** Product / Mobile UX · **Confidence:** High · **Verification:** Visual assessment (`screenshots/390px/02-match-drawer.png`)
- **Affected:** `src/components/MatchCard.tsx`, `src/components/MatchDrawer.tsx`
- **Description:** Adding a subtle progress bar showing frames won vs `distance` and placing `High Break` tiles side-by-side (`2`-column even on mobile) makes live status faster to scan and surfaces more frames above the fold.
- **Recommended Correction:** Compact `info-grid` for break tiles and add subtle match progress pips.

### `UX-002` — Cross-tour Player Profile & Head-to-Head view
- **Severity:** P4 · **Category:** Product Differentiation · **Confidence:** Medium · **Verification:** Roadmap review (upstream validation needed)
- **Affected:** New view + server routes (`?p=`, `?t=8`, `?p1=&p2=`)
- **Description:** Leveraging already-available `snooker.org` endpoints for season form and head-to-head rivalry cards inside `MatchDrawer` adds substantial fan value beyond a bare scoreboard.
- **Recommended Correction:** Implement in Phase 2 after P1/P2 fixes and live `X-Requested-By` payload verification.

### `UX-003` — User-friendly empty states & `.ics` session calendar export
- **Severity:** P4 · **Category:** Product UX · **Confidence:** High · **Verification:** Visual assessment (`screenshots/390px/09-empty-state-simulated.png`)
- **Affected:** `src/components/LiveView.tsx`, `src/components/TournamentsView.tsx`
- **Description:** Replace `"±147 minute window"` API jargon with `"No matches right now"` + `View Upcoming` / `View Results` buttons, and optionally add one-click `.ics` export for followed matches or tournament sessions.
- **Recommended Correction:** Copy polish + client-side `.ics` generator.
