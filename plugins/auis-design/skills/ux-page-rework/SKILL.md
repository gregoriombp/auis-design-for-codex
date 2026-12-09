---
name: ux-page-rework
description: "Compare a refinement and a structural redesign of an existing product route. Use when the user wants alternative UX directions or side-by-side prototypes for the same task."
---

# Compare two directions for a page

Identify the current route and user task. Trace entry points, subpages, data dependencies, permission boundaries and exit states. Read project conventions, product vocabulary, current components and tokens. Preserve live work and the starting revision. Capture a baseline at the same viewport and state used for comparison if a preview is available.

Find the points where people may hesitate, miss a consequence or lose context. Separate observed problems from hypotheses. Use visual references for composition and density, and content references for hierarchy and sequence. Disclose inaccessible references.

- **Refinement** keeps navigation and task order. Improve the primary action, labelling, grouping, spacing or feedback within the current structure.
- **Restructure** changes how people accomplish the same task. Show the new order, how existing links and permissions survive, and what becomes harder to find.

Compare the two against the same scenario, including one edge case. Explain which direction you recommend and what evidence would change your choice. For an assessment, stop with the comparison. If the user chose one direction, implement only that one. For two requested working versions, use isolated worktrees or the project's preview mechanism from the same baseline. Avoid switching or cleaning a dirty working tree. Keep previews on separate loopback ports and preserve running sessions.

Check both layouts, focus order, navigation, responsive behaviour, errors and recovery. Run available project checks. Return labelled preview locations or changes, trade-offs and verification limits. Leave merging and publication to an explicit request.
