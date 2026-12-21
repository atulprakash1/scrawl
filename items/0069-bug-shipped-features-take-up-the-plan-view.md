---
id: 69
type: bug
title: Shipped features and their stories take up the Plan view
status: done
assignee: claude
labels: [ui]
severity: ant
created: 2026-12-21T13:38
updated: 2026-12-21T13:42
shipped: ecf5f70
release: 0.3.0
---
## Description
In the Plan tab every feature card lists all its stories, including features that have already
shipped (`status: done`). Those finished cards push the features still in progress far down the page.
Shipped features should be minimized: show only the feature row and its "N/N done" footer, with a
way to expand the stories when needed.

## Acceptance
- [x] A feature with `status: done` shows its header row and footer but not its stories
- [x] A shipped feature can be expanded to show its stories and collapsed again
- [x] Features that aren't shipped look and behave as before (stories listed, drag to re-parent)

## Activity
- 2026-12-21 13:38 · claude · Created at the user's request.
- 2026-12-21 13:38 · claude · Picked up on branch scrawl/69-minimize-shipped-features. Plan: hide the story list of done features in plan.js behind a show/hide toggle in the footer.
- 2026-12-21 13:38 · claude · Shipped features (status done) now show only their header and "N/N done" footer in the Plan view, with a ▸ show / ▾ hide button to open their stories for the session. Checked in Chrome: all 8 features minimized, #23 expands to its 5 stories and collapses again, and a not-done feature still lists its stories as a drop target.
- 2026-12-21 13:38 · claude · PR: https://github.com/atulprakash1/scrawl/pull/42
- 2026-12-21 13:42 · scrawl · Shipped: ecf5f70 is on main
- 2026-12-21 14:25 · claude · Released in v0.3.0
