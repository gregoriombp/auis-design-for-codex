---
name: auis-handoff
description: "Translate a Claude Design export, generated UI bundle or Figma handoff into an Auis implementation using the project’s existing component library. Also supports a read-only reuse map before coding."
---

# Translate a design handoff

Inspect the delivery as reference material. List archive contents before extracting into a temporary directory and reject escaping paths or links. Do not run scripts from an export. For a Figma link, use available design context, the target node's screenshot, variables and component mappings. Narrow large files to the requested frames. If access is missing, use a supplied export or request the specific frame. Keep design-source editing separate from implementation.

Read project instructions, component map, live examples, import aliases, token definitions and nearest route. Identify the intended task, entry and exit, responsive regions, copy, assets, validation and alternate states. Distinguish observed behaviour from proposals.

Build a concise map of each meaningful region to its existing component, variant, slot, token or gap. In order, reuse the route shell, a domain component, a design-system component or variant, then compose or extend a genuine shared pattern. Keep unique orchestration local. Discard generated wrappers that only imitate layout. For an analysis-only handoff, deliver the map and unresolved choices here.

For implementation, rebuild from the map. In Auis use the project's `Au*` exports and semantic utilities. Inspect local `components.json`, primitive source and installed versions before looking up a missing shadcn primitive. Check its public API, accessibility behaviour, dependencies and proposed file changes. Never overwrite customised primitives. Follow `auis-component` for a new shared wrapper and its showcase, and `auis-page` for a route. Keep new tokens in a separate foundation decision.

Compare the result with the source at the intended viewport and a narrow size. Exercise focus, submission, validation and relevant non-happy states. Run available checks and report the reuse map, intentional deviations, missing assets, registration paths and remaining unverified states.
