---
id: 71
type: bug
title: No way to delete an item from the board
status: done
assignee: claude
labels: [ui]
severity: beetle
created: 2026-12-21T13:48
updated: 2026-12-21T13:57
shipped: d57cfbe
release: 0.3.0
---
## Description
There is no Delete button: a throwaway card (e.g. #70 "sdsd") can only be hidden by marking it
`wontfix` or removed by deleting its file by hand. The item drawer should have a Delete button that
removes the item for good, after asking first.

## Acceptance
- [x] The item drawer has a Delete button that asks for confirmation before doing anything
- [x] Deleting removes the item file and its attachments folder, and the card disappears from every view
- [x] Stories that had the deleted item as their `parent` lose that parent (with an Activity line) instead of pointing at a missing item
- [x] Not shown in read-only mode

## Activity
- 2026-12-21 13:48 · claude · Created at the user's request.
- 2026-12-21 13:48 · claude · Picked up on branch scrawl/71-delete-item. Plan: store.remove() deletes the file, its attachments and parent links; a confirmed 🗑 Delete button in the drawer calls it.
- 2026-12-21 13:49 · claude · Added a 🗑 Delete button to the item drawer: after a confirm that names the item, its attachments and any stories under it, store.remove() deletes the file and .scrawl/attachments/<id>/, clears parent on its stories (with an Activity line) and logs the delete. Checked in Chrome on an in-memory copy of the board (cancel keeps everything; confirm removes #70 from board, Plan and index.json, only its own attachments, and unparents a story). Read-only: the drawer's action buttons are already hidden there and store.remove() refuses, checked in code only.
- 2026-12-21 13:49 · claude · PR: https://github.com/atulprakash1/scrawl/pull/43
- 2026-12-21 13:57 · scrawl · Shipped: d57cfbe is on main
- 2026-12-21 14:25 · claude · Released in v0.3.0
