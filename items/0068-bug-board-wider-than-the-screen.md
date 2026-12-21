---
id: 68
type: bug
title: Board is wider than the screen and scrolls sideways
status: done
assignee: claude
labels: [ui]
severity: beetle
created: 2026-12-21T13:26
updated: 2026-12-21T13:35
rank: i
shipped: 4193f4f
release: 0.3.0
---
## Description
The board doesn't fit the window horizontally. On a 1512px-wide window (13-14" laptop) the last
column ("Shipped!") is cut off at the right edge and `#board` gets a horizontal scroll bar.

Measured in Chrome: each of the six columns is `flex: 0 0 272px` (`app/css/` line ~302), so with the
16px gaps and 24px padding the board is 1760px wide against a 1512px viewport, about 250px too wide.
The columns should share the available width (shrink, with a sensible minimum) so all of them are
visible on one screen without scrolling sideways.

## Acceptance
- [x] On a 1512px-wide window, all six columns are fully visible and `#board` has no horizontal scroll bar
- [x] Columns grow to fill wider screens instead of leaving empty space on the right
- [x] Folding the Someday pile or Shipped! column gives the space back to the others
- [x] Cards stay readable (no clipped titles or badges) at the narrowest supported width; below that a scroll bar is acceptable

## Activity
- 2026-12-21 13:26 · claude · Created at the user's request. Reproduced in Chrome: 6 × 272px fixed columns make the board 1760px wide on a 1512px window.
- 2026-12-21 13:27 · me · Moved to ready (Claude's tray)
- 2026-12-21 13:30 · claude · Picked up on branch scrawl/68-board-fits-screen. Plan: let columns flex to share the board width with a minimum, keep folded columns narrow.
- 2026-12-21 13:48 · claude · Columns now share the board width (flex 1 1 0, min 200px, max 360px): measured in Chrome, 231px each at 1512px with no scroll, 299px at 1920px; past ~2290px they stop at 360px and the board centres. A folded column is now a narrow strip with its title on its side (44-52px), so the others widen (322px each at 1512px with both folded); below ~1330px with all open the board scrolls, headers like "Someday pile" wrap to two lines at 200px.
- 2026-12-21 13:50 · claude · PR: https://github.com/atulprakash1/scrawl/pull/41
- 2026-12-21 13:33 · me · Moved to resolved (Resolved)
- 2026-12-21 13:35 · scrawl · Shipped: 4193f4f is on main
- 2026-12-21 14:25 · claude · Released in v0.3.0
