# 09 — Product & UX Assessment

Evaluated as a **mobile-first snooker companion** used in short, repeated check-ins between frames.

## Evaluation Against Core Criteria

1. **Immediate live match identification:** **Strong.** The pulsing crimson `LIVE` badge, top-nav badge count, and subtle emerald border make live matches immediately scannable once in view — though the tall Demo banner pushes them down on mobile (`MOB-005`).
2. **Understanding match state without opening details:** **Good.** `BO11`, `Table 1`, `BREAK`, `FT`, local start time, and winner highlights are clear. Missing: a compact `"First to 6"` / progress indicator showing how close a player is to winning (`UX-001`).
3. **Frame scores & breaks prioritised:** **Partial.** Completed century count and high break are surfaced nicely in gold on cards, while frame-by-frame details live cleanly inside `MatchDrawer` — though 4 stacked metadata tiles push frames low on `390px` screens. Current live-frame points/break are unavailable from `snooker.org`.
4. **Live / Upcoming / Completed distinction:** **Strong.** Distinct badge colors (crimson / amber / neutral) and bolded winner scores communicate status cleanly.
5. **Quickly following preferred players:** **Mixed.** One-tap stars on cards and rankings are intuitive, **but** the `Follow` column is clipped at `320px`, defaults pre-follow two players silently (`FUNC-004`), and `Following` only shows the currently selected tour.
6. **Navigation hierarchy:** **Good, with gaps.** Top desktop pill nav and mobile bottom bar are clear, **but** lack URL/Back-button support (`FUNC-002`) and leave `Tournaments` stuck on the last viewed event (`FUNC-005`).
7. **Empty states:** **Mixed.** `Following` empty state has a helpful `Browse Rankings` CTA. `Live & Today` empty state uses API jargon (`"±147 minute window"`) without a quick action to view `Upcoming` or `Results` (`UX-003`).
8. **Clear primary purpose per screen:** **Strong.** Scores, Tournaments, Rankings, and Following each stay focused without dashboard clutter.
9. **Optimised for repeated short mobile sessions:** **Needs tightening.** Compacting mobile status/info tiles, fixing `320px–360px` card headers and Rankings layout, and adding History Back support will dramatically improve quick phone check-ins.
10. **What makes it more valuable than a basic scores site:** Cross-tour favourites, projected-ranking impact during live events, Head-to-Head context, and `.ics` session reminders.

## Categorised Breakdown

### Works Well Today
- Cohesive, broadcast-grade dark baize-green aesthetic and crisp tabular numerals.
- Clean local timezone formatting and composite `(EventID, Round, Number)` match identity.
- Score-change flash micro-animation and clear `snooker.org` attribution.
- Fast local rendering (~226–242 ms `DOMContentLoaded`).

### UX Friction
- Horizontal card overflow at `320px` and `360px` (`MOB-001`).
- Clipped `Follow` column and missing `Move` deltas on mobile Rankings (`MOB-002`).
- Contradictory error + empty state with no Retry button (`MOB-003`).
- `0` filter counts during initial load (`MOB-006`).
- Browser Back leaving the app instead of closing `MatchDrawer` (`FUNC-002`).
- Silently pre-followed players `[5, 12]` and single-tour `Following` scope (`FUNC-004`).

### Missing Core Capabilities (Next Phase)
- Cross-tour Player Profile view (`?p=`, `t=8`) and Head-to-Head comparison (`?p1=&p2=`).
- Proper History/URL deep linking (`/event/2401`, `/match/2401/14/1`).
- Service worker / offline stale banner for flaky mobile connections.

### Product Differentiation Opportunities
- Compact frame-progress pip bar (`4 / 6`) on live match cards (`UX-001`).
- Live "Who needs X frames" / "Title decider" highlights and `.ics` session export (`UX-003`).

### Ideas Requiring Upstream Data Validation
- Real-world `snooker.org` `FrameScores` format variants across Main, Q, Women, and Seniors tours.
- Availability of `Estimated` flags, `Sessions` text, and `Projected*` ranking updates during active tournaments.
- Browser notification feasibility (requires persistent polling/push or open tab).
