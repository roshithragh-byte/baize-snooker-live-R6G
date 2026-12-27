# 05 — Functional Test Report

All runtime checks below executed against the local **Demo Mode** build (`http://localhost:5173` → `http://localhost:3001`). Live upstream `api.snooker.org` transitions could not be executed (`SNOOKER_API_HEADER` unset) and are explicitly marked **NOT TESTED**.

## Scores / Live Matches

| Workflow | Expected | Actual | Status | Evidence / Ref |
| --- | --- | --- | --- | --- |
| Match list loading | Loads active matches grouped by tournament | 6 matches rendered under Scottish Open 2026 | **PASS** | `screenshots/390px/01-live-today.png` |
| Live match identification | Distinct visual status for live matches | Red pulsing dot + `LIVE` badge + subtle emerald card border | **PASS** | `screenshots/desktop/01-live-today.png` |
| Match status filters | `All`, `Live`, `On Break`, `Starting Soon`, `Finished` filter correctly | Verified: `Live=2`, `On Break=1`, `All=6` | **PASS** | Playwright test log |
| Filter preserved across sub-tabs | Unclear UX; switching sub-tab resets or preserves intentionally | Returning to `Live & Today` kept `Live` filter active (`2` cards) with no clear indicator in sub-tab | **WARN** | `FUNC-005` |
| Frame scores & century breaks | High break / century count displayed | `2 centuries · High 112` rendered in gold | **PASS** | `screenshots/320px/01-live-today.png` |
| Current break / active frame | Show active frame/break when available | Not supported by `snooker.org` API; shows completed frames count & high break | **NOT TESTED** | Upstream limitation |
| Simulate live frame (Demo Mode) | Clicking `Simulate frame` updates scores & triggers flash | Trump vs O'Sullivan changed `4–3` → `4–4`; `.score-updated` applied | **PASS** | `screenshots/desktop/09-live-simulated.png` |
| Manual Refresh bypasses cache | Forces fresh upstream fetch | Calls `liveQuery.refetch()` without `?force=1`, returning cached data in live mode | **FAIL** | `FUNC-003` (source) |
| Live transition: upcoming → live | Updates status & starts polling | Not testable without live upstream feed; source shows `MatchDrawer` uses initial `status` snapshot | **NOT TESTED** / Source defect | `FUNC-001` |
| Live transition: live → completed | Updates status & stops polling | Not testable without live upstream feed; source shows `MatchDrawer` never stops polling | **NOT TESTED** / Source defect | `FUNC-001` |

## Upcoming Matches

| Workflow | Expected | Actual | Status | Evidence / Ref |
| --- | --- | --- | --- | --- |
| Day grouping & local times | Grouped by Today / date in local TZ | Grouped `Today`, `Sun, Jan 10` – `Wed, Jan 13` | **PASS** | `screenshots/390px/03-upcoming.png` |
| Narrow mobile card rendering | No horizontal overflow at `320px` / `360px` | Overflow `46px` (`320px`) and `6px` (`360px`); time badge clipped | **FAIL** | `MOB-001`, `screenshots/320px/03-upcoming.png` |
| Empty state | Helpful guidance if no upcoming matches | Source renders `No upcoming matches scheduled` pointing to Tournaments tab | **PASS (source)** | `src/components/LiveView.tsx` |

## Results

| Workflow | Expected | Actual | Status | Evidence / Ref |
| --- | --- | --- | --- | --- |
| Results window dropdown | Updates count for `0`, `1`, `2`, `3`, `7` days | Returned `4`, `8`, `10`, `11`, `14` matches respectively | **PASS** | Playwright test log |
| Winner & score presentation | Winner bolded, score highlighted green | `Judd Trump 5–3`, `Ronnie O'Sullivan 5–2` clearly styled | **PASS** | `screenshots/320px/01-live-today.png` |
| `320px` narrow overflow | No horizontal overflow | `13px` horizontal overflow (`3` overflowing elements) | **FAIL** | `MOB-001` |

## Events / Tournaments

| Workflow | Expected | Actual | Status | Evidence / Ref |
| --- | --- | --- | --- | --- |
| Season calendar list | Grouped Active / Upcoming / Completed | Rendered Scottish Open 2026 (LIVE), 4 Upcoming, 3 Completed | **PASS** | `screenshots/390px/05-tournaments.png` |
| Event detail & round draw | Shows venue, defending champ, round pills, matches | Scottish Open 2026 rendered 5 rounds, 15 matches | **PASS** | `screenshots/390px/06-tournament-draw.png` |
| Re-entering Tournaments tab | Returns to calendar or remembers state clearly | Stays stuck on `Scottish Open 2026` even after visiting Scores and clicking Tournaments again | **FAIL** | `FUNC-005` |

## Rankings

| Workflow | Expected | Actual | Status | Evidence / Ref |
| --- | --- | --- | --- | --- |
| Ranking tabs (`World Money`, `Projected`, etc.) | Loads selected list | `World Money` (24 rows) and `Projected` heading switched cleanly | **PASS** | `screenshots/390px/07-rankings.png` |
| Player search | Filters rows & handles empty result | `selby` → `1` row; `nonexistentplayerxyz` → `No players matched` | **PASS** | Playwright test log |
| Rank movement & Follow visibility on mobile | Key info visible at `320px–390px` | `Move` column hidden (`≤ 820px`); `Follow` column clipped at `320px–360px` | **FAIL** | `MOB-002`, `screenshots/320px/07-rankings.png` |

## Favourites / Following

| Workflow | Expected | Actual | Status | Evidence / Ref |
| --- | --- | --- | --- | --- |
| First-visit defaults | Clean empty state unless user followed players | `localStorage` was `null`, yet 2 players (`Judd Trump`, `Ronnie O'Sullivan`) were silently pre-followed | **FAIL** | `FUNC-004` |
| Add & persist pinned match across reload | Star persists after `page.reload()` | Saved `["2401:14:1"]`; aria-label remained `Remove match from favorites` after reload | **PASS** | Playwright test log |
| Empty state after unfollowing all | Shows helpful CTA | Rendered `Browse Rankings` CTA & `No followed matches yet` | **PASS** | `screenshots/desktop/10-following-empty.png` |
| Cross-tour following | Shows followed players from all tours | `allLoadedMatches` only includes active `tour` — other tours' matches disappear | **FAIL (source)** | `FUNC-004` (`src/App.tsx:141`) |

## Tour Switching

| Tour | Cards Loaded | Subtitle Updated | Status |
| --- | ---: | --- | --- |
| `q` (Q Tour) | 3 | `Q Tour matches in progress…` | **PASS** |
| `women` (Women) | 2 | `Women matches in progress…` | **PASS** |
| `seniors` (Seniors) | 2 | `Seniors matches in progress…` | **PASS** |
| `main` (Main Tour) | 6 | `Main Tour matches in progress…` | **PASS** |

## Match Drawer

| Workflow | Expected | Actual | Status | Evidence / Ref |
| --- | --- | --- | --- | --- |
| Open via click / Enter & close via `×` | Opens scoreboard & frame strip, closes cleanly | Opened & closed cleanly; 7 frames rendered with 50+/100+ break badges | **PASS** | `screenshots/390px/02-match-drawer.png` |
| Escape key | Closes drawer & restores focus | Closed drawer, but focus dropped to `BODY` instead of card | **PARTIAL FAIL** | `A11Y-001` |
| Outside click (backdrop) | Closes drawer | Clicking `(40, 200)` closed drawer | **PASS** | Playwright test log |
| Focus trap inside dialog | `Tab` cycles inside dialog | Focus never entered dialog on open; `Tab` cycled background cards | **FAIL** | `A11Y-001` |
| Browser Back button | Closes drawer | Navigated away from app to `about:blank` | **FAIL** | `FUNC-002` |
| Dynamic polling when status changes | Starts/stops polling on live transition | Uses `initialMatch.status === 1` snapshot instead of latest data | **FAIL (source)** | `FUNC-001` |
| TBD player header fallback | Blank spacer or neutral icon | Source renders literal text `'Cue'` when nationality is empty (`MatchDrawer.tsx:125,163`) | **WARN (source)** | Source inspection |
