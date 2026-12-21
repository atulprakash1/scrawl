---
id: 67
type: bug
title: Merges from item/ branches aren't linked to their items
status: done
assignee: claude
labels: []
severity: beetle
created: 2026-12-21T12:25
updated: 2026-12-21T13:27
shipped: bfd80f3
release: 0.3.0
---
## Description
`refsOf()` in `app/js/store.js` only recognises merge commits from `scrawl/<id>-slug` branches. Projects whose code branches use the `item/<id>-slug` prefix (e.g. Aeropilot) get no link from a merged PR to its item, so the card doesn't ship. Aeropilot's bundled `scrawl.html` was patched by hand to accept both prefixes; that patch was never upstreamed, so rebuilding its bundle would revert it.

## Acceptance
- [x] Merge commits from both `item/<id>-…` and `scrawl/<id>-…` branches resolve to item <id>
- [x] A fresh `dist/scrawl.html` build matches Aeropilot's hand-patched copy

## Activity
- 2026-12-21 12:25 · claude · Created and picked up: found as the only drift between Aeropilot's scrawl.html and a fresh bundle.
- 2026-12-21 12:25 · claude · refsOf() now accepts item/ and scrawl/ merge branches; a fresh bundle matches Aeropilot's copy apart from comment wording. PR #40.
- 2026-12-21 13:27 · scrawl · Shipped: bfd80f3 is on main
- 2026-12-21 14:25 · claude · Released in v0.3.0
