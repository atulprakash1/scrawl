---
id: 72
type: story
title: Redesign the Plan page
status: done
assignee: claude
labels: [ui]
size: M
created: 2026-12-21T14:11
updated: 2026-12-21T14:22
shipped: daa64b9
release: 0.3.0
---
## Description
The Plan page mixes open and shipped work: a sticky Proposed lane on the left and a grid of feature
cards in rank order on the right, so with every feature shipped it is a wall of finished cards.
Open work should come first and shipped work should be folded away.

New layout, one column top to bottom:
1. Summary strip: counts of proposed, features in progress, open stories, shipped; each jumps to its section.
2. Needs a decision (Proposed): a band only when something is proposed, else a one-line hint.
3. In progress: features that aren't `done` as wide cards with a progress bar split by story status;
   unfinished stories listed, finished ones folded into "+N done". Still drop targets for re-parenting.
4. Loose stories: open stories without a feature (also a drop target to take a story out of its feature).
5. Shipped: folded the first time, then remembers open/folded per browser. One compact line per shipped
   feature (expand to see its stories), then shipped stories without a feature.

Rules: closed means `done`; `resolved` still counts as in progress. `wontfix` and ideas stay off the page.
Rank order within sections. Read-only: no decide buttons, no dragging.

## Acceptance
- [x] Proposed and in-progress work appear above shipped work; shipped features no longer fill the page
- [x] The summary strip shows the counts and jumps to each section
- [x] In-progress features show a status-split progress bar and fold their finished stories
- [x] The Shipped section folds, and remembers open/folded across reloads
- [x] Accept/reject and drag-to-re-parent still work; read-only hides them

## Activity
- 2026-12-21 14:11 · claude · Created from the agreed Plan page redesign.
- 2026-12-21 14:11 · claude · Picked up on branch scrawl/72-plan-redesign. Plan: rewrite the tree in plan.js as five sections in one column; restyle in scrawl.css.
- 2026-12-21 14:13 · claude · Plan page is now one column: summary strip, Needs a decision, In progress (wide feature cards with a status-split progress bar and finished stories folded), stories without a feature, then Shipped folded (remembered per browser). Checked in Chrome on an in-memory board with today's data and with statuses changed in memory: section order, jump links, folds and persistence, ✔ all, drag-to-re-parent, read-only and a 420px width.
- 2026-12-21 14:13 · claude · PR: https://github.com/atulprakash1/scrawl/pull/44
- 2026-12-21 14:22 · scrawl · Shipped: daa64b9 is on main
- 2026-12-21 14:25 · claude · Released in v0.3.0
