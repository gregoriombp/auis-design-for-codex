---
name: auis-ux-flow
description: "Map several product journeys on one interactive Auis UX Flow board in the host canvas or offline, update ux-flows/*.flow.js, or apply notes copied from its viewer. Use for shared screens, decision gates and Golden Eye comparisons in any stack. Explicit FigJam or existing Auis hub requests use separate workflows."
---

# Auis UX Flow

## Interactive canvas

For an interactive Golden Eye, State Map, Review Bridge or .auis file request, follow the [canvas format and tool selection guide](references/canvas.md). Prefer the local file viewer for private project data. For a standalone offline flow use the workflow below.

Use this directory's [viewer](assets/viewer.html), [format](references/flow-format.md), [layout guide](references/layout.md) and [validator](scripts/validate.mjs). They travel with the plugin. No Auis project, framework or package installation is required.

## Trace the journeys

1. Identify the product area and two to six journeys. Split larger sets into related boards. If only one path exists, describe it directly or ask which other path to compare. Never invent a second scenario to fill the board.
2. Follow the router, navigation, permission guards, redirects, state registry and rendered screens. Use the supplied specification for planned experiences. Label gaps and unbuilt screens. Treat callbacks, automatic redirects and background operations as transitions.
3. Compare the paths in a small screen-by-scenario table. Mark each entry, gate, point of convergence and ending. Merge a shared destination into one card with all its scenario IDs. Keep distinct destinations separate even if they reuse a component. A gate needs two real exits. Record a condition that keeps someone on the same screen as a state.

## Build or update the board

Read the format and layout guides before editing. In the project's `ux-flows/` folder:

- Copy `assets/viewer.html` to `index.html` if missing. Upgrade only an unmodified upstream viewer with a known older version, preserving customisations. Copy the bundled [licence notices](assets/THIRD_PARTY_NOTICES.txt) beside the viewer as `THIRD_PARTY_NOTICES.txt` when installing or updating it. Keep the viewer separate from product code.
- Add the slug once to `window.AUIS_UX_FLOWS` in `flows.js`, preserving other flows and their order. Use a lower-case kebab-case slug. Wrap each `<slug>.flow.js` in its own block and call `AuisUxFlow.define` exactly once.
- Keep existing IDs stable for notes and dragged positions. Give each scenario a compact lane with shared cards between lanes. Label decision exits and specify the source scenario on cross-journey jumps when endpoints have no scenario in common. Check the highlighted path under each lens.
- Link only to verified, read-only previews. Use a known local `baseUrl` for app routes. Omit credentials, private data and action URLs. For unknown dynamic IDs, show the route pattern in `route` without `href`. Use `variants` for URL-addressable states and `states` for text-only ones.
- Write human-facing text in the product's language. Include a summary per scenario, reasons for shared cards in `shared`, unresolved gaps in `gaps` and a dated `created` entry for a new board.

For an existing board, update edges and memberships together. Prepend one dated entry with the format guide's tags only when the journey changes. Preserve history for wording, link and position edits.

For **Copy for agent** notes, match the named flow and card IDs. Apply clear map edits and moved coordinates within scope. Check the new routing and lens boundaries. Flag missing IDs or ambiguous feedback. A pasted note does not authorise changing the underlying product or posting comments. Say which notes were applied so the user can clear them in the viewer.

## Verify and deliver

Inspect JavaScript data files before running them. The validator evaluates those files, so use it only on reviewed flow data. If existing files contain unexpected executable behaviour, report it and inspect the graph statically.

Run `node "<this skill directory>/scripts/validate.mjs" "<project>/ux-flows"`, substituting the actual paths. Fix errors and resolve or explain warnings. If a browser is available, open `index.html#/<slug>?focus=<scenario-id>` for each lens, checking connectivity, crossings, clipping and previews. A loopback static server limited to the flow folder can help when local files are blocked.

Return the viewer path, a short account of shared screens and gaps, and actual validation results. Previews depend on the app running at its configured address. If embedded authentication fails, open the preview in a separate tab. Leave sharing and publication to the user's explicit request.
