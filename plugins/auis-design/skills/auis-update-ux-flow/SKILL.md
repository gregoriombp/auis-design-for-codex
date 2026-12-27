---
name: auis-update-ux-flow
description: "Change the graph or update history of an existing Auis UX Flow hub page, including Golden Eye pages at app/auis/ux-flow/*/page.tsx. Use auis-ux-flow-golden-eye for standalone .flow.js maps and the Flow Bridge workflow for queued suggestions."
---

# Update a hub journey

Resolve the title or slug through `app/auis/ux-flow/_data/flow-meta.ts`. Read the page, referenced routes, local update types and any incoming cross-flow links before changing it. Clarify only if several pages fit or the intended branch would be ambiguous. For a missing page, report the mismatch before creating anything.

## Change the graph

- For ordinary pages preserve the shared `FlowDiagram` and slug, exported `NODES` with the entry first, and `EDGES`. Use `screen`, `decision` or `crossflow`, local edge presets and labelled decision exits with explicit source handles. For Golden Eye preserve `BASE_NODES`, scenario memberships, lens controls, four-sided handles and variant previews.
- Keep existing IDs stable because comments and pending suggestions point to them. Remove obsolete edges with their nodes. Check reachability from each entry, all exits, convergence points, inline loaders and safe preview routes. Represent unbuilt destinations with the local placeholder convention.
- Adjust row positions, branch spacing and canvas height as needed. Synchronise screen lists, scenario summaries and design rationale. Change hub registration only when its metadata changes.

## Record meaningful changes

Use the local `FlowUpdate` union. Prepend a single entry to the page's inline `updates` array for a structural change, preserving older entries. Use the supplied date or today's date in YYYY-MM-DD form and one short, user-facing sentence of up to 140 characters. Combine applicable tags.

| Change | Tag |
| --- | --- |
| Added screen or decision | `new-page` |
| Removed node | `removed-page` |
| New decision exit | `new-branch` |
| Reroute, cross-flow jump, changed scenario membership or convergence | `flow-rework` |
| New integration affecting the journey | `integration` |

For spelling, styling, position or URL corrections alone, make the requested correction without inventing a structural event. On the first logged change, use `_components/flow-updates` to render `FlowUpdatesBadge` in `PageHero.trailing` and `FlowUpdatesHistorySection` last.

Run the project's type and lint checks. Inspect the changed path and any affected lenses, preview links, latest badge and history order. Return the route, journey change, tags if any, and checks actually performed.
