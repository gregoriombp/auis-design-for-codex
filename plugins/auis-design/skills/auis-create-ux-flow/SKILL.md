---
name: auis-create-ux-flow
description: "Add a single-journey React Flow page to an existing Auis UX Flow hub at /auis/ux-flow. Use only for an explicitly requested hub page, including branches within one journey. For standalone boards use auis-ux-flow-golden-eye."
---

# Add one journey to the Auis hub

Confirm the project contains `app/auis/ux-flow/` and read its `example/page.tsx`, `_components/flow-editor.tsx` and `_data/flow-meta.ts`. Use a comparable local page if the example was removed. Do not scaffold a hub into an unrelated repository. For an existing slug, update the existing page. A compiled comparison of multiple journeys uses the Golden Eye hub workflow.

Trace the entry, user actions, decisions, reconvergences, exits and jumps into other registered flows. Cross-check links against actual routes. Choose a unique kebab-case slug and create `app/auis/ux-flow/<slug>/page.tsx` with the project's tokens, Au components, Icon and page primitives.

## Preserve the board contract

- Export `NODES` with the entry screen first and `EDGES` with stable, unique IDs. Render the shared `FlowDiagram` from `../_components/flow-editor`. Its `flow` prop must exactly match the folder slug because this scopes Review Bridge comments and edit suggestions.
- Use `screen` for a step with title, optional note and a real safe internal `href` or `#` if unbuilt. Use `decision` with a short question and two or more genuine exits. Label each exit and set `sourceHandle` to `left`, `bottom` or `right`. Use `crossflow` only for a destination registered at `/auis/ux-flow/<other-slug>`.
- Reuse `edgeBase`, `branchEdge` and `crossEdge`. Align the main column by centre. The example centres at x=380 with screen, decision and crossflow left edges at 280, 260 and 288. Space rows roughly 160 to 220 px apart, allowing extra room at decisions. Set the canvas height to at least 800 px and allow 200 px after the last row.
- Keep the screen list and design decisions consistent with the graph. Use the local `FlowUpdate[]` convention, starting with today's `new-page` entry. Put `FlowUpdatesBadge` in `PageHero.trailing` and `FlowUpdatesHistorySection` last.

Register slug, title, description and group once in `FLOW_META`. Reuse a suitable product group or extend `FLOW_GROUPS`. Reserve Examples for shipped samples. Product flows belong in the hub registry. For requested inline expansion, add the target to `LOADERS` in `_components/flow-subflow.tsx` with its exported nodes and edges.

Run available type and lint checks. Verify gallery and sidebar placement, labelled paths, preview destinations, terminal states and the dated badge. Check the toolbar without submitting test comments or suggestions to a live queue. Return the route, files changed and any unverified links.
