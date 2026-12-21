---
id: 68
type: bug
title: Board is wider than the screen and scrolls sideways
status: ready
assignee: me
labels: [ui]
severity: beetle
created: 2026-12-21T13:26
updated: 2026-12-21T13:27
rank: i
---
## Description
The board doesn't fit the window horizontally. On a 1512px-wide window (13-14" laptop) the last
column ("Shipped!") is cut off at the right edge and `#board` gets a horizontal scroll bar.

Measured in Chrome: each of the six columns is `flex: 0 0 272px` (`app/css/` line ~302), so with the
16px gaps and 24px padding the board is 1760px wide against a 1512px viewport, about 250px too wide.
The columns should share the available width (shrink, with a sensible minimum) so all of them are
visible on one screen without scrolling sideways.

## Acceptance
- [ ] On a 1512px-wide window, all six columns are fully visible and `#board` has no horizontal scroll bar
- [ ] Columns grow to fill wider screens instead of leaving empty space on the right
- [ ] Folding the Someday pile or Shipped! column gives the space back to the others
- [ ] Cards stay readable (no clipped titles or badges) at the narrowest supported width; below that a scroll bar is acceptable

## Activity
- 2026-12-21 13:26 · claude · Created at the user's request. Reproduced in Chrome: 6 × 272px fixed columns make the board 1760px wide on a 1512px window.
- 2026-12-21 13:27 · me · Moved to ready (Claude's tray)
