---
name: auis-simplify
description: "Simplify an Auis route or section when clutter, repeated information, nested cards or competing actions obscure the task. Use for removing, combining or deferring content."
---

# Auis Simplify

Identify the primary task from the request, rendered screen and route code. If two plausible interpretations would remove different capabilities, clarify which task matters. Respect any areas the user wants left alone. Keep a review or proposal read-only.

## Make a cut plan

Inspect the route and its local components, project component map, typography recipes and registered State Mode scenarios in `lib/auis-states/registry.ts`. Include empty, error, loading, read-only and overlay states where present. Record the accessible names, actions, destinations and recovery paths that must survive.

For each proposed change, explain what stays visible, moves behind disclosure, merges or disappears. Identify the surviving path to any action that moves. Include the reasoning in the result. Carry out an implementation request once scope is clear.

## Apply the smallest useful change

- Give the frequent action priority in its context. Use existing `AuTabs`, `AuSegmented`, `AuSheet` or `AuDropdownMenu` for secondary choices when people can still find them. Never make hover the only way to discover an action.
- Within an `AuCard` or modal, try spacing or dividers in place of redundant inner frames. Keep borders and status colours that communicate grouping, selection or risk.
- Reuse the available `display-*`, `body-*` and spacing recipes. Preserve navigation, labels, keyboard flow, warnings, permissions, consequences and recovery actions. Cut repeated explanations without changing meaning.
- Remove only local code orphaned by these changes. Leave shared component APIs and foundation tokens intact. Check for `?ge=` recipes that rely on any changed label.

## Verify reachability

Revisit the affected states at the target desktop and mobile sizes, in supported themes. Compare before and after, including keyboard access to moved actions, long labels and failure recovery. Run appropriate project checks, including `npm run ds:check -- <changed files>` when available. Report the cuts, merges and new locations, plus any state you could not test.
