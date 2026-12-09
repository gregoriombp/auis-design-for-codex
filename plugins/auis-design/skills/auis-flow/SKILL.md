---
name: auis-flow
description: "Create or update an Auis navigation map in FigJam when the user explicitly wants a FigJam board. Connect screen cards, decisions and UI states to verified routes. Excludes Figma screenshot imports and local flow viewers."
---

# Map a feature in FigJam

Read the feature brief and inspect the application's routes, navigation, guards and State Mode registry where available. Separate the intended experience from verified implementation. Resolve the destination from a supplied board link or clear project context. Ask only when the target is ambiguous or access is missing.

Use the available Figma integration's FigJam workflow and inspect an existing board before editing it. If write access is unavailable, provide a Markdown specification with the screen inventory, transitions, conditions and states. Identify what remains unpublished.

## Draw the map

- Use the existing naming convention or `Auis Flow · Product · Feature`. Place the feature goal and any known owner above the journey. Keep unrelated board content intact.
- Arrange editable cards from left to right. Each card carries the name, route, source path and status. Mark proposed destinations as planned and stubs as in development. Claim production only with release evidence. Where release status is unknown, say which screens are implemented locally.
- Give each transition a user-visible trigger. Draw decisions as diamonds with labelled outcomes, including recovery and permission paths. Rejoin branches at their common screen.
- Add a sticky beside each screen listing applicable loading, empty, validation, success and failure states. Use existing state names and deep links where verified. Keep screen mock-ups in the prototype.
- Use colour and text together for status. Separate long sub-journeys spatially. Create further boards or modify a macro board only if requested.

If code cross-links are requested, place one `// Flow: <verified board URL>` after imports in relevant existing pages, preserving directives and unrelated links. Do not create route stubs for planned cards.

Read the board back to check labels, linked endpoints, legibility and completeness. Return the verified board link, planned screens, unresolved branches and any code links changed.
