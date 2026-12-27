# 04 — Responsive Mobile Audit & Screenshot Index

## Viewport Matrix Results

Tested in headless Google Chrome `158.0.8127.36` via Playwright against `http://localhost:5173` (proxying `/api` → `http://localhost:3001`).

| Device Profile | Viewport | Header / Bottom Nav | Live Overflow | Upcoming Overflow | Results Overflow | Following Overflow | Rankings Clipped Els | Header Collision |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Small mobile | `320 × 700` | `65px` / `64px` | `0px` | **`46px` (96 els)** | **`13px` (3 els)** | **`46px` (84 els)** | **`125` clipped** | No |
| Standard mobile | `360 × 800` | `65px` / `64px` | `0px` | **`6px` (8 els)** | `0px` | **`6px` (7 els)** | **`53` clipped** | No |
| Common Android | `390 × 844` | `65px` / `64px` | `0px` | `0px` | `0px` | `0px` | `0` (2-line wraps) | No |
| Large mobile | `430 × 932` | `65px` / `64px` | `0px` | `0px` | `0px` | `0px` | `0` | No |
| Tablet | `768 × 1024` | `65px` / `64px` | `0px` | `0px` | `0px` | `0px` | `0` | No |
| Desktop baseline | `1440 × 900` | `65px` / `0px` | `0px` | `0px` | `0px` | `0px` | `0` | No |

*Note on Rankings clipping:* `.table-card { overflow: hidden }` masks `docOverflow = 0` while cutting off the right-side `Follow` column completely at `320px` and partially at `360px` (`MOB-002`).

*Note on Playwright `full_page=True` fixed bottom nav:* On tall full-page screenshots, Chromium stamps `position: fixed; bottom: 0` at `y = viewportHeight` (mid-page). This is a screenshot-stitching artifact, **not** an overlap bug during normal scrolling.

## Visual Inspection Notes

- **`320px` (`Live & Today`):** Header, tour selector (`Main Tour`), and refresh button fit cleanly without collision. The stacked Demo Mode banner consumes ~118px of vertical space before `Live & Today` heading (`MOB-005`). Match cards fit cleanly on `Live & Today`, but fail on `Upcoming`/`Following`/`Results` when `eventShortName · roundName` is long (`MOB-001`).
- **`320px` (`Upcoming` & `Following`):** The top metadata line (`The Masters · Round 1 (Last 16) BO11 Table 1 13:00`) pushes cards past the viewport edge and slices the `13:00` time badge in half.
- **`320px` & `390px` (`Rankings`):** On `320px`, the `Follow` column is completely clipped past the right border (only the `F` of `FOLLOW` peeks through). On both `320px` and `390px`, player names wrap onto two lines (`Judd / Trump`, `Mark / Allen / Northern / Ireland`), and rank movement deltas (`Move` column) are hidden (`MOB-002`).
- **`390px` (`MatchDrawer`):** Clean typography and clear 50+/100+ break badges. Single-column `.info-tile` stacking below `480px` pushes `FRAME-BY-FRAME` low on mobile so only 4 frames appear before scrolling (`UX-001`).
- **`768 × 1024` (Tablet):** Because the responsive breakpoint is `@media (max-width: 820px)`, tablet portrait renders the mobile bottom navigation bar and single-column match cards instead of a 2-column grid (`MOB-004`).
- **Safe-area spacing:** CSS uses `env(safe-area-inset-bottom)` on `.bottom-nav`, `.app-main`, and `.site-footer` (source verified; physical iOS notch rendering **NOT TESTED**).

## Complete Screenshot Index (44 Real Captures)

| Path | Viewport | Scenario | Observation / Issue ID |
| --- | --- | --- | --- |
| `screenshots/320px/01-live-today.png` | `320 × 700` | Live & Today default | Clean cards; tall Demo Mode banner (`MOB-005`) |
| `screenshots/320px/02-match-drawer.png` | `320 × 700` | Match Detail drawer | Fits width (`docOverflow=0`); tall info tiles (`A11Y-001`, `UX-001`) |
| `screenshots/320px/03-upcoming.png` | `320 × 700` | Upcoming matches | **`46px` overflow**, `13:00` badge clipped (`MOB-001`) |
| `screenshots/320px/04-results.png` | `320 × 700` | Recent results | **`13px` overflow** (`MOB-001`) |
| `screenshots/320px/05-tournaments.png` | `320 × 700` | Tournaments calendar | Fits width cleanly |
| `screenshots/320px/06-tournament-draw.png` | `320 × 700` | Scottish Open 2026 draw | Fits width cleanly |
| `screenshots/320px/07-rankings.png` | `320 × 700` | World Money rankings | **`Follow` column clipped**; `Move` hidden; 2-line names (`MOB-002`) |
| `screenshots/320px/08-following.png` | `320 × 700` | Following tab | **`46px` overflow** from Masters card (`MOB-001`, `FUNC-004`) |
| `screenshots/360px/01-live-today.png` | `360 × 800` | Live & Today default | Clean cards; tall banner (`MOB-005`) |
| `screenshots/360px/02-match-drawer.png` | `360 × 800` | Match Detail drawer | Fits cleanly |
| `screenshots/360px/03-upcoming.png` | `360 × 800` | Upcoming matches | **`6px` overflow** (`MOB-001`) |
| `screenshots/360px/05-tournaments.png` | `360 × 800` | Tournaments calendar | Clean |
| `screenshots/360px/07-rankings.png` | `360 × 800` | World Money rankings | **`53` clipped elements** (`MOB-002`) |
| `screenshots/360px/08-following.png` | `360 × 800` | Following tab | **`6px` overflow** (`MOB-001`) |
| `screenshots/390px/01-live-today.png` | `390 × 844` | Live & Today default | Clean layout, strong hierarchy |
| `screenshots/390px/02-match-drawer.png` | `390 × 844` | Match Detail drawer | Clear scoreboard; 4 frames visible above fold |
| `screenshots/390px/03-upcoming.png` | `390 × 844` | Upcoming matches | Clean |
| `screenshots/390px/04-results.png` | `390 × 844` | Recent results | Clean |
| `screenshots/390px/05-tournaments.png` | `390 × 844` | Tournaments calendar | Clean, clear Triple Crown tags |
| `screenshots/390px/06-tournament-draw.png` | `390 × 844` | Scottish Open 2026 draw | Clean round chips and matches |
| `screenshots/390px/07-rankings.png` | `390 × 844` | World Money rankings | Player names wrap onto 2 lines; `Move` hidden (`MOB-002`) |
| `screenshots/390px/08-following.png` | `390 × 844` | Following tab | Clean, pre-populated default players (`FUNC-004`) |
| `screenshots/390px/09-empty-state-simulated.png` | `390 × 844` | Empty `/api/live` (simulated) | Uses jargon `"±147 minute window"`, no CTA (`UX-003`) |
| `screenshots/390px/10-error-state-simulated.png` | `390 × 844` | HTTP `500` `/api/live` (simulated) | Shows alert **plus** empty state, no Retry (`MOB-003`) |
| `screenshots/390px/11-loading-skeleton-simulated.png` | `390 × 844` | Slow `/api/live` (simulated) | Shimmer cards work; filter chips show `0` (`MOB-006`) |
| `screenshots/430px/01-live-today.png` | `430 × 932` | Live & Today default | Clean |
| `screenshots/430px/02-match-drawer.png` | `430 × 932` | Match Detail drawer | Clean |
| `screenshots/430px/05-tournaments.png` | `430 × 932` | Tournaments calendar | Clean |
| `screenshots/430px/07-rankings.png` | `430 × 932` | World Money rankings | Clean; `Move` still hidden (`MOB-002`) |
| `screenshots/tablet/01-live-today.png` | `768 × 1024` | Live & Today default | Uses mobile 1-col + bottom nav (`MOB-004`) |
| `screenshots/tablet/02-match-drawer.png` | `768 × 1024` | Match Detail drawer | Clean slide-over |
| `screenshots/tablet/05-tournaments.png` | `768 × 1024` | Tournaments calendar | Single-column (`MOB-004`) |
| `screenshots/tablet/07-rankings.png` | `768 × 1024` | World Money rankings | `Move` column hidden (`MOB-002`) |
| `screenshots/tablet/08-following.png` | `768 × 1024` | Following tab | Single-column (`MOB-004`) |
| `screenshots/desktop/01-live-today.png` | `1440 × 900` | Live & Today default | Strong 2-column broadcast layout |
| `screenshots/desktop/02-match-drawer.png` | `1440 × 900` | Match Detail drawer | Crisp hero scoreboard & frame strip |
| `screenshots/desktop/03-upcoming.png` | `1440 × 900` | Upcoming matches | Clean |
| `screenshots/desktop/04-results.png` | `1440 × 900` | Recent results | Clean |
| `screenshots/desktop/05-tournaments.png` | `1440 × 900` | Tournaments calendar | Clean 2-column calendar |
| `screenshots/desktop/06-tournament-draw.png` | `1440 × 900` | Scottish Open 2026 draw | Clean |
| `screenshots/desktop/07-rankings.png` | `1440 × 900` | World Money rankings | Clean, `Move` deltas visible |
| `screenshots/desktop/08-following.png` | `1440 × 900` | Following tab | Clean (`FUNC-004`) |
| `screenshots/desktop/09-live-simulated.png` | `1440 × 900` | After `Simulate frame` | Score updated `4–3 → 4–4` with flash |
| `screenshots/desktop/10-following-empty.png` | `1440 × 900` | Following empty state | Clean empty state with `Browse Rankings` CTA |
