---
id: 73
type: bug
title: Board note counts rejected (wontfix) items forever
status: done
assignee: claude
labels: [ui]
severity: ant
created: 2026-12-21T14:32
updated: 2026-12-21T14:34
shipped: fbf2a0b
release: 0.3.1
---
## Description
Under the board, "+2 not on the board (proposed / wontfix). Proposals wait in the Plan view." shows all
the time in another repo whose Proposed lane is empty: the two items are `wontfix`. Rejected items are
finished and never leave, so the note can never go away and asks for nothing.
The note should only mention proposals, link to the Plan view, and disappear when there are none.

## Acceptance
- [x] With only wontfix items off the board, no note is shown
- [x] With proposals, the note says how many wait and opens the Plan view when clicked
- [x] The note still only appears on the Board view

## Activity
- 2026-12-21 14:32 · claude · Created at the user's request (seen in another repo).
- 2026-12-21 14:32 · claude · Picked up on branch scrawl/73-note-only-proposals. Plan: count only proposed items in renderHidden() and make the note a link to the Plan view.
- 2026-12-21 14:33 · claude · The note under the board now counts only proposals ("2 proposals wait in the Plan view", a link to the Plan view) and is empty otherwise, so wontfix items no longer keep it up. Checked in Chrome: no note with only wontfix items, 1 and 2 proposals worded right, clicking opens the Plan view.
- 2026-12-21 14:33 · claude · PR: https://github.com/atulprakash1/scrawl/pull/45
- 2026-12-21 14:34 · scrawl · Shipped: fbf2a0b is on main
- 2026-12-21 14:35 · claude · Released in v0.3.1
