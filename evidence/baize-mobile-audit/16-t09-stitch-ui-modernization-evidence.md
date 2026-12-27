# T09 — Stitch UI Modernization Evidence

**Task ID:** T09  
**Repository:** `roshithrg147/baize-snooker-live`  
**Application Branch:** `fix/baize-remediation`  
**Pre-Stitch Baseline SHA:** `36e61e15b08a54bca55e4d5a4a6fdc08f2246825` (T08)  
**Rollback Backup Branch:** `backup/pre-stitch-ui-20261228` → `36e61e15b08a54bca55e4d5a4a6fdc08f2246825` (verified remote ref)  
**T09 Application Commit SHA:** `c98dc084447e44c781fc1c3df5514393a7bb4b33`  
**Untouched `main` SHA:** `8d31ab7b6005e26a1e3733da30807a61f6e80262`  
**Evidence Branch:** `evidence/baize-mobile-audit-20261227`  
**Prior Evidence SHA:** `546eddf93facf67e6913ac8cb31d235ac7a5ca9b` (T08)  
**Execution Date:** 2026-12-27 (UTC)

---

## 1. Summary

Implemented the Google Stitch **Baize Snooker Live** design system across the React frontend on `fix/baize-remediation`, after creating and verifying the remote rollback branch `backup/pre-stitch-ui-20261228` pinned to the exact pre-Stitch T08 commit (`36e61e15b08a54bca55e4d5a4a6fdc08f2246825`).

- No Vercel deployments were triggered; hosting, SSO, domains, Hobby plan, and T08 Vercel Web Analytics (`src/main.tsx`) were preserved unchanged.
- No backend routes, API contracts, Demo Mode safeguards, or live API credentials (`SNOOKER_API_HEADER` unset) were changed.
- No existing user data, Git history, `main`, or prior evidence commits were altered.

---

## 2. Stitch Design Source Inspected

Source archive uploaded by owner (replacing unavailable local host path `/home/machinerg/Documents/UIUX/SnookerLiveUpdates/stitch_baize_snooker_live_interface`):

- `stitch_baize_snooker_live_interface.zip`
  - `baize_snooker_live_design_system.md` (color tokens, typography, radii, elevation, glass dock, arena hierarchy)
  - `home_desktop/` (`code.html`, `screen.png`, `images/image_1.png`, `image_2.png`, `image_3.png`)
  - `home_mobile/` (`code.html`, `screen.png`, `images/image_1.png`, `image_2.png`, `image_3.png` — byte-identical images)
  - `schedule_fixtures_desktop/` (`code.html`, `screen.png`)
  - `schedule_fixtures_mobile/` (`code.html`, `screen.png`)

### Deliberate Deviations (Documented)

1. **Monogram avatars instead of AI placeholder portraits:** `images/image_2.png` and `image_3.png` (~1.2 MB each) are fictional portraits labeled "Judd Vance" and "Zhao Chen" in the Stitch mockup. Displaying them beside real player names (e.g., Judd Trump, Ronnie O'Sullivan) would be misleading, so clean circular monogram initials avatars with emerald/outline rings are used instead (enforced by `tests/stitchUi.test.ts`).
2. **Optimized arena backdrop only:** `images/image_1.png` (1.4 MB PNG) was resized/compressed to `public/assets/hero-arena.jpg` (109,105 bytes JPEG, 1376×768 natural dimensions).
3. **No Tailwind CDN dependency added:** Stitch `code.html` uses Tailwind Play CDN; all tokens were translated directly into `src/index.css` custom properties with zero new npm dependencies.
4. **Un-exported screens harmonized via design system tokens:** Rankings, Tournaments, Following, and MatchDrawer had no standalone Stitch screen exports; they were styled consistently using `baize_snooker_live_design_system.md` tokens while keeping all existing functionality and T05/T06 CSS/DOM contracts intact.

---

## 3. Changed Files (`c98dc084447e44c781fc1c3df5514393a7bb4b33`)

11 files changed (`2,764 insertions(+)`, `1,072 deletions(-)`):

- `index.html` — `class="dark"`, `theme-color: #0B0F0C`, Google Fonts (`Wix Madefor Display`, `Instrument Sans`, `Spline Sans Mono`), title `Baize Snooker Live — Scores & Fixtures`
- `public/assets/hero-arena.jpg` — optimized arena backdrop asset (109 KB JPEG)
- `src/index.css` — full Stitch dark-first arena palette (`#0B0F0C` / `#101411` / `#181D19` / `#1C211D` / `#262B28` / `#0F6E48` / `#84D8A9` / `#D9383A` / `#D4B46A`), floating glass pill bottom dock (`rgba(18, 22, 19, 0.94)`, `backdrop-filter: blur(22px)`, safe-area padding), responsive hero/rail/day-strip layout, `@media (prefers-reduced-motion: no-preference)` animations, tightened `<= 360px` header spacing (zero overflow at `320px`), flex ellipsis truncation on `.milestone-venue-text`, preserved T05 & T06 CSS contracts
- `src/components/Header.tsx` — Stitch 4-ball SVG emblem in `#0F6E48` badge, desktop `"World Tour Centre"` / mobile `"Sample Data"`/`"Live API"` subtitle, pill nav with `aria-current="page"`, `header-mode-pill`
- `src/components/BottomNav.tsx` — Stitch floating rounded-full glass dock, `aria-current="page"`, preserved `#mobile-nav-live`, `#mobile-nav-tournaments`, `#mobile-nav-rankings`, `#mobile-nav-favorites`
- `src/components/LiveView.tsx` — Featured Hero Match Card (`/assets/hero-arena.jpg`, crimson `LIVE · TABLE X` badge, circular monogram initials, `Spline Sans Mono` scores, desktop frame telemetry bar + `View Match Details →` CTA), desktop 8/4 split with **World Rankings Top 5** rail on `Live & Today`, dynamic **Day Strip** from real `groupMatchesByDay()` + fixture rows with `Remind`/`Pinned` toggle + **Tour Milestones** rail with flex ellipsis venue truncation on `Upcoming`, styled `Results` tab
- `src/components/MatchCard.tsx` — Stitch tonal card, `.meta-chip`, `.player-state-dot`, `.foot-actions`, `.foot-cue`, preserving T05 selectors
- `src/components/MatchDrawer.tsx` — optional `mode` prop with truthful Demo Mode attribution (`Sample fixture frame feed (Demo Mode) · Attribution: snooker.org`)
- `src/components/RankingsView.tsx` — optional `mode` prop with truthful Demo Mode subtitle (`sample placeholder standings (Demo Mode)`), preserving T06 selectors
- `src/App.tsx` — `eventsPreviewQuery` (`['events', tour]`), passes `mode`, `rankings`, `events`, `onOpenRankings` to `LiveView`, `mode` to `Header`/`RankingsView`/`MatchDrawer`, updated footer with Demo Mode placeholder disclosure and quick nav links (no stray middot)
- `tests/stitchUi.test.ts` — focused T09 invariant tests (hero asset presence/size, Stitch fonts + dark theme-color, `BottomNav` IDs/`aria-current`, no fictional portraits)

**Confirmed untouched:** `src/main.tsx` (T08 `<Analytics />` mount unchanged), `package.json`, `package-lock.json`, `server/`, `api/`, `vercel.json`.

---

## 4. Automated Verification Results

Run on final T09 tree (`c98dc084447e44c781fc1c3df5514393a7bb4b33`):

| Command | Result |
| --- | --- |
| `npm test` | **PASS** — 31/31 tests, 8/8 suites (`0` failed, `0` skipped), including T04, DATA-001, T05, T06, T07, T08 (`webAnalytics.test.ts`), and T09 (`stitchUi.test.ts`) |
| `npm run typecheck` | **PASS** — `tsc -b --noEmit && tsc -p tsconfig.server.json --noEmit` (exit 0) |
| `npm run lint` | **PASS** — `oxlint` found `0` warnings and `0` errors on 28 files |
| `npm run build` | **PASS** — client `dist/` (`index.html` 1.17 kB, `index-DA4DwNGQ.css` 41.29 kB, `index-HfZqQ3nn.js` 317.29 kB, `hero-arena.jpg` 109 KB) + server `dist-server/` |

---

## 5. Playwright Responsive, Geometry & Functional Verification

Executed via headless Chromium against the locally built production bundle (`PORT=3099 node dist-server/index.js`, Demo Mode) at `320×700`, `360×800`, `390×844`, `430×800`, and `1440×900` (see `screenshots/t09/after/metrics.json`):

| Check | Result |
| --- | --- |
| Horizontal overflow (`scrollWidth <= innerWidth`) | **27/27 PASS** across `320px`, `360px`, `390px`, `430px`, and `1440px` (`Scores`, `Upcoming`, `Results`, `Rankings`, `Tournaments`, `Following`, `MatchDrawer`) |
| `320px` header right-edge fit | **Fixed & PASS** (initial pass caught `+3px` overflow at `323px`; tightened `<= 360px` header spacing to `320px`) |
| Floating dock clearance at scroll bottom | **PASS** — `32px` clear above last interactive footer link (`snooker.org`) at `320px`, `360px`, `390px`, and `430px` |
| Rankings `FOLLOW` column header | **PASS** — `clientW: 50`, `scrollW: 50`, `clipped: false` at `320px`, `360px`, `390px`, and `430px` |
| Hero backdrop image load | **PASS** — `/assets/hero-arena.jpg`, `complete: true`, `1376×768` |
| Match card Follow/Star toggle | **PASS** — toggled `star-btn ` ↔ `star-btn active` without navigating away |
| MatchDrawer open & close | **PASS** — opened and closed cleanly; zero overflow on `390px` and `1440px` |
| Demo Mode `Simulate frame` | **PASS** — triggered `/api/demo/tick` and updated hero match score |
| Upcoming `Remind` → `Pinned` toggle | **PASS** — toggled fixture reminder state cleanly |
| Console errors | **0** |
| Failed HTTP requests (`>= 400`) | **0** |
| Outbound `snooker.org` requests | **0** |
| Local-only `pageerror` note | 5× `Unexpected token '<'` (one per `page.goto`), verified via `curl` to be `/_vercel/insights/script.js` returning the local Express SPA fallback `index.html` (`200 text/html`), expected outside Vercel's edge runtime and confirming T08 `<Analytics />` remains mounted |

---

## 6. Visual Evidence Index

### Before (pre-Stitch `36e61e1`)

- `screenshots/t09/before/320-scores.png`
- `screenshots/t09/before/390-scores.png`
- `screenshots/t09/before/390-upcoming.png`
- `screenshots/t09/before/390-rankings.png`
- `screenshots/t09/before/1440-scores.png`

### After (T09 `c98dc08`)

- Mobile `320px`: `screenshots/t09/after/320-scores.png`, `320-rankings.png`, `320-upcoming.png`
- Mobile `360px`: `screenshots/t09/after/360-scores.png`, `360-rankings.png`
- Mobile `390px`: `screenshots/t09/after/390-scores.png`, `390-upcoming.png`, `390-results.png`, `390-rankings.png`, `390-tournaments.png`, `390-following.png`, `390-drawer.png`
- Mobile `430px`: `screenshots/t09/after/430-scores.png`, `430-rankings.png`
- Desktop `1440px`: `screenshots/t09/after/1440-scores.png`, `1440-scores-full.png`, `1440-upcoming.png`, `1440-rankings.png`, `1440-drawer.png`
- Raw metrics JSON: `screenshots/t09/after/metrics.json`

### Visual Inspection Polish Applied Before Final Commit

1. Tightened `<= 360px` header padding, brand width, select width, and refresh icon button size to eliminate the `3px` horizontal overflow at `320px`.
2. Wrapped Tour Milestones venue text in `<span className="milestone-venue-text">` inside a flex container so long venue strings ellipsize cleanly before the date badge instead of clipping.
3. Increased `--bg-dock` alpha (`0.88` → `0.94`) for better frosted-glass legibility over scrolled content.
4. Removed a stray leading middot before `snooker.org` in the footer links row.

---

## 7. Remaining Limitations

- **Live `api.snooker.org` mode NOT TESTED:** No approved `SNOOKER_API_HEADER` configured; all runtime checks ran in Demo Mode.
- **No Vercel deployment performed:** Per T09 instructions, changes were pushed only to `fix/baize-remediation`; the live T08 deployment (`dpl_DV5ptH6aKT9prB7cdVAhp1KKa3Qy`) remains untouched pending owner review.
- **Physical device verification NOT performed:** Viewport checks ran in headless Chromium on Linux; real iOS/Android safe-area insets and font rendering should be spot-checked by the owner during review.
- **Local-only `/_vercel/insights/script.js` fallback:** Produces a benign `Unexpected token '<'` `pageerror` on local Express Demo Mode (no Vercel edge runtime); resolves automatically when deployed on Vercel.
