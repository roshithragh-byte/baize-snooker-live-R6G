# 06 — Accessibility Audit (WCAG 2.2 AA)

**Tooling note:** `axe-core`, `lighthouse`, and `pa11y` CLIs are not installed in this environment and no new dependencies were added. Evaluation combined **automated Playwright DOM/computed-style checks**, **keyboard interaction scripts**, and **source inspection**. Physical screen-reader testing (VoiceOver / TalkBack / NVDA) was **NOT TESTED**.

## Summary of Results

| Area | Criterion | Result | Finding |
| --- | --- | --- | --- |
| Semantic HTML & heading hierarchy | 1.3.1, 2.4.6 | **PASS** | Single `<h1>` per view (`Live & Today`, `Main Tour Calendar`, `World Money`, `Following`), clean `<header>`, `<nav>`, `<main>`, `<footer>`, `<aside>` |
| Accessible names on controls | 4.1.2 | **PASS** | `0` missing accessible names across all 6 viewports |
| Nested interactive controls | 4.1.2 | **FAIL** | Every `MatchCard` nests `<button class="star-btn">` inside `<article role="button" tabIndex="0">` (`6` per Live screen) — `A11Y-002` |
| Modal dialog focus entry & trap | 2.4.3, 2.1.2 | **FAIL** | Focus stays on card when `MatchDrawer` opens; `Tab` escapes immediately to background cards (`focus_escaped_dialog_on_tab: true`) — `A11Y-001` |
| Focus restoration on `Escape` | 2.4.3 | **FAIL** | `Escape` closes `MatchDrawer` cleanly, but focus falls to `BODY` instead of returning to trigger card — `A11Y-001` |
| Live regions for score updates | 4.1.3 | **FAIL** | `aria-live="polite"` is on the status strip (re-renders `"updated Xs ago"` every 15s); score changes are NOT announced — `A11Y-004` |
| Colour contrast | 1.4.3 | **FAIL** | White (`#fff`) on `#ef4444` badge (`.nav-badge`, `.bottom-badge`, `10–10.5px`) = **`3.76:1`** (below `4.5:1` threshold) — `A11Y-003` |
| Touch target size (24px min) | 2.5.8 | **FAIL** | `.group-title-btn` (`143.3 × 19px`), footer `snooker.org` link (`73 × 15px`) fall below `24×24px` height — `A11Y-003` |
| Touch target comfort (44px rec.) | 2.5.5 (AAA / mobile best practice) | **WARN** | `20` controls on Live (`320px`) and `36` controls on Rankings (`320px`) are under `44×44px` (`#tour-selector` `26px` tall, `#btn-refresh` `34×34px`, `.star-btn` `28×28px`, `.seg-btn` `28px` tall, `.chip` `29px` tall) — `A11Y-003` |
| Small font sizes | Readability | **WARN** | `10px` (`.bottom-badge`), `10.5px` (`.nav-badge`), `11px` (`.mode-tag`, `.chip-count`, `.status-badge`, mobile nav labels) |
| Focus visibility | 2.4.7 | **PASS (partial)** | Browser default focus ring on buttons; `.search-input:focus` sets `border-color: var(--baize-400)` without outline (subtle on dark bg); explicit `:focus-visible` styling recommended |
| Text scaling (200% zoom) | 1.4.4 | **NOT TESTED** | Not separately captured; likely compounds `320px` overflow (`MOB-001`) |
| Reduced motion (`prefers-reduced-motion`) | 2.3.3 | **FAIL (source)** | `src/index.css` defines `pulseRing`, `scoreFlash`, `spin`, `shimmer`, and `drawerIn` with no `@media (prefers-reduced-motion: reduce)` override |
| Screen readers (VoiceOver / TalkBack) | — | **NOT TESTED** | No real assistive-tech device available |

## Reproduction Evidence — `MatchDrawer` Keyboard Test

```json
{
  "focused_before": "match-card-2401-14-1",
  "focused_on_open": "match-card-2401-14-1",
  "focus_escaped_dialog_on_tab": true,
  "focus_trail_sample": [
    { "el": "BUTTON:", "in_dialog": false },
    { "el": "match-card-2401-14-2", "in_dialog": false },
    { "el": "BUTTON:", "in_dialog": false },
    { "el": "match-card-2401-13-4", "in_dialog": false }
  ],
  "closed_by_escape": true,
  "focused_after_escape": "BODY",
  "closed_by_outside_click": true
}
```
