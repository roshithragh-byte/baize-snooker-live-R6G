# 13 — T06 Rankings Mobile Layout Verification Evidence (`MOB-002`)

**Task:** T06 — Rankings mobile layout  
**Implementation Branch:** `fix/baize-remediation`  
**Starting Baseline Commit (T05):** [`56d3c9f9639eb45dfc8aabddc95cd84a59d38b76`](https://github.com/roshithrg147/baize-snooker-live/commit/56d3c9f9639eb45dfc8aabddc95cd84a59d38b76)  
**Pinned T06 Application Commit:** [`0eeac3494bbeb4f7899154cbd9695dfab62c64e5`](https://github.com/roshithrg147/baize-snooker-live/commit/0eeac3494bbeb4f7899154cbd9695dfab62c64e5)  
**Verification Date:** 2026-12-27 (UTC)  
**Runtime Mode:** Demo Mode (`SNOOKER_API_HEADER` unset; `node dist-server/index.js` serving built `dist/`)

---

## 1. Scope & Acceptance Criteria

- **Objective:** Resolve audited rankings-table mobile clipping/overflow (`MOB-002`) while keeping **rank**, **movement**, **player name**, **earnings**, and **Follow** visible and usable.
- **Acceptance criteria:**
  1. Zero horizontal page overflow caused by the rankings screen at `320px`, `360px`, `390px`, and `430px`.
  2. Rank, movement information, player identity, earnings, and Follow remain visible/readable and operable.
  3. Follow/unfollow works at narrow widths without triggering unintended navigation.
  4. Representative long player names and large earnings values do not overlap, clip essential data, or push the Follow control outside the usable viewport.
  5. Only T06-scoped files are modified.

## 2. Implementation Summary & Changed Files

Committed in [`0eeac3494bbeb4f7899154cbd9695dfab62c64e5`](https://github.com/roshithrg147/baize-snooker-live/commit/0eeac3494bbeb4f7899154cbd9695dfab62c64e5) on `fix/baize-remediation`:

1. `src/components/RankingsView.tsx`
   - Added `.rank-delta-inline` inside the `Pos` cell (`td.rank-pos`) so movement (`▲`/`▼`/`–`) remains visible when `.hide-sm` hides the desktop `Move` column below `820px`.
   - Added semantic column/cell classes (`.rank-col-pos`, `.rank-col-earnings`, `.rank-col-follow`, `.rank-flag`, `.rank-player-meta`, `.rank-player-name`) while preserving ranking data, ordering, and Follow/unfollow logic.
2. `src/index.css`
   - Kept `.rank-delta-inline` hidden above `820px`; added `overflow-wrap: anywhere` on `.rank-player-name` and `white-space: nowrap` on `.rank-money`.
   - Under `@media (max-width: 820px)`: set `.rankings-table { table-layout: fixed; }`, displayed `.rank-delta-inline` (`10.5px`), and tuned compact column widths (`Pos` `44px`, `Earnings` `84px`, `Follow` `50px`, `thead th` `10px` / `0.03em` letter-spacing).
3. `tests/rankingsLayout.test.ts`
   - Added 3 static regression assertions covering `.rank-delta-inline`, column width classes, `table-layout: fixed`, and `overflow-wrap: anywhere`.

---

## 3. Before / After Viewport Evidence (Chrome DevTools MCP)

**Method:** Headless Chrome via `chrome-devtools-plugin` MCP (`resize_page` + `evaluate_script` DOM/bounding-rect inspection) against the local production build (`node dist-server/index.js`) in Demo Mode across 24 `World Money` rows.

| Viewport | Before (`56d3c9f`) | After (`0eeac34`) |
| --- | --- | --- |
| `320 × 700` | `docOverflow: 0`, **`tableScrollWidth: 349` vs `cardClientWidth: 290`**, **`clippedFollow: 24`**, **`visibleMoveCount: 0`** | `docOverflow: 0`, **`tableScrollWidth: 290 === cardClientWidth: 290`**, **`clippedFollow: 0`**, **`visibleMoveCount: 24`** |
| `360 × 800` | `docOverflow: 0`, **`tableScrollWidth: 349` vs `cardClientWidth: 330`**, **`clippedFollow: 24`**, **`visibleMoveCount: 0`** | `docOverflow: 0`, **`tableScrollWidth: 330 === cardClientWidth: 330`**, **`clippedFollow: 0`**, **`visibleMoveCount: 24`** |
| `390 × 844` | `docOverflow: 0`, `tableScrollWidth: 360 === cardClientWidth: 360`, `clippedFollow: 0`, **`visibleMoveCount: 0`** | `docOverflow: 0`, **`tableScrollWidth: 360 === cardClientWidth: 360`**, **`clippedFollow: 0`**, **`visibleMoveCount: 24`** |
| `430 × 932` | `docOverflow: 0`, `tableScrollWidth: 400 === cardClientWidth: 400`, `clippedFollow: 0`, **`visibleMoveCount: 0`** | `docOverflow: 0`, **`tableScrollWidth: 400 === cardClientWidth: 400`**, **`clippedFollow: 0`**, **`visibleMoveCount: 24`** |

### Long-Name & Large-Earnings Stress Test (`320 × 700`)
- **Method:** Injected synthetic values (`Bartholomew Alexandersson-Constantinopoulos` and `£12,345,678`) into row 1 via `evaluate_script` after T06 build, then measured `table.scrollWidth` and `.star-btn` right edge against `.table-card`.
- **Result:** `stressScrollWidth: 290` (`=== cardClientWidth`), `stressFollowFits: true` (no horizontal clipping or overlap).

### Follow / Unfollow Interaction Verification (`320 × 700`)
- **Method:** Programmatically clicked the first row's `.rankings-table .star-btn` via `evaluate_script`, waited `50ms` for React state update, verified `.active` class toggled (`true -> false`), then clicked again to restore (`false -> true`).
- **Result:** `followToggled: true`; no unintended navigation occurred.

---

## 4. Automated Checks vs. Manual/Browser Observations

### Automated Checks (CLI)
| Command | Result |
| --- | --- |
| `npm test` (`tsx --test tests/*.test.ts`) | **PASS** — 21 / 21 tests across 5 suites (3 new T06 CSS/TSX assertions + 3 T05 + 4 T04 + 11 T01/T02) |
| `npm run typecheck` (`tsc -b --noEmit && tsc -p tsconfig.server.json --noEmit`) | **PASS** |
| `npm run lint` (`oxlint`) | **PASS** — 0 warnings, 0 errors across 24 files |
| `npm run build` (`tsc -b && vite build && tsc -p tsconfig.server.json`) | **PASS** |

### Manual / Browser Observations (Chrome DevTools MCP)
- Verified `320×700`, `360×800`, `390×844`, and `430×932` DOM geometry (`docOverflow`, `tableScrollWidth`, `cardClientWidth`, `clippedFollow`, `visibleMoveCount`), synthetic long-name/large-earnings stress test, and Follow toggle at `320×700` in Demo Mode.

---

## 5. Known Limitations & Caveats

- **Post-fix PNG screenshots were not captured or visually inspected** for T06; viewport evidence relies on Chrome DevTools DOM/bounding-rect measurements (`evaluate_script`).
- **Automated `tests/rankingsLayout.test.ts` assertions** verify TSX/CSS source structure only, not rendered browser geometry.
- **Live `api.snooker.org` mode was not tested** (no approved `SNOOKER_API_HEADER` configured).
- **Touch target sizing** for `.star-btn` (`28×28px` vs `44×44px`) is out of scope for T06 and remains in **T10**.
