---
name: auis-create-ux-flow-golden-eye
description: "Create a compiled Golden Eye React Flow page inside an existing Auis /auis/ux-flow hub when explicitly requested. Overlay related journeys with scenario lenses, State Mode previews and Review Bridge comments. Standalone maps use auis-ux-flow-golden-eye."
---

# Create a Golden Eye hub view

Read `app/auis/ux-flow/example-golden-eye/page.tsx` or an equivalent local compiled page and its shared overlay and comment modules. This workflow relies on the hub's self-contained React Flow implementation. If it is absent, explain what is missing and suggest the standalone viewer. A single journey in the hub uses the shared FlowDiagram instead.

1. Trace each scenario from entry to terminal state. Compare screens, gates and convergence points in a membership table. Merge genuinely shared destinations, retaining a stable ID and every owning scenario. Keep unrelated journeys on separate boards. Two to six related scenarios usually fit.
2. Adapt the local compiled template in `app/auis/ux-flow/<slug>-golden-eye/page.tsx`. Replace its example data and labels. Preserve `SCENARIO`, `ALL`, `FOCI`, the screen and decision constructors, `BASE_NODES`, `EDGES`, `NODE_SCENARIOS` and `focusBand` relationships. Use distinct existing palette tokens, reserving amber for decisions and red for errors.
3. Lay out a lane per journey and shared cards between lanes. The example uses roughly 440 px between columns and 175 to 200 px between rows. Give each edge explicit source and target handles such as `b-s` and `t-t`. Use the template's base, branch and cross presets. Label decision exits and check each lens for continuity.
4. Preserve scenario dots, lens controls inside and outside fullscreen, drag positions excluding the generated band, Escape handling and the preview's reset to the first variant on each new card. Scope `useGoldenEyeComments({ flow })` to the exact folder slug including its suffix. Reuse `GoldenEyeCommentComposer` and `GoldenEyeScreenPreview`. Keep comments in Review Bridge. Golden Eye has no structural suggestion endpoint.
5. Derive variant URLs from `lib/auis-states/registry.ts`. Prefer an existing `?state=` axis. When `FlowStateDriver` is present, safe interaction-only variants can use a URL-encoded `?ge=` recipe such as `t:Open details>>w:400>>t:Edit`. Verify each target and avoid any route or action that saves, sends, spends or deletes. Mark unavailable previews honestly.
6. Document scenarios and shared screens below the canvas. Initialise the dated `new-page` history, badge and history section. Register the compiled title, slug, description and product group in `_data/flow-meta.ts`. Keep compiled pages out of `flow-subflow.tsx` because their handles and section nodes are incompatible with the standard board.

Run the project's type and lint checks. Inspect the full graph, each lens, preview variants, drag behaviour, fullscreen and comment composer without sending live test comments. Return the hub link, scenario count, convergence points, gaps and checks performed.
