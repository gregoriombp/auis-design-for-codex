---
name: auis-deslop
description: "Clean up AI-generated visual and copy patterns on named Auis routes while preserving navigation, controls and state behaviour. Use for a focused cleanup of generic styling, filler or gratuitous effects."
---

# Auis Deslop

Scope the work to the requested routes. Honour an audit-only request. For a standard cleanup, preserve layout structure, component APIs, tokens and behaviour. Use the current project's instructions, component map, typography and product vocabulary.

## Establish the baseline

Get the scenarios from `npm run states:list -- <route>` if available or `lib/auis-states/registry.ts`. Include safe `?ge=` interactions after checking what each step does. Inspect an unregistered screen at its own URL. Record before screenshots in supported themes and an inventory of links, button and tab names, fields, test IDs and headings for each state. Check whether text changes could break `t:<label>` recipes.

In an authorised test browser, [the wiring inventory](scripts/wiring.js) and [the visual probe](scripts/slop-probe.js) are standalone browser functions. In an existing Playwright test, read each trusted file relative to this skill and use `await page.evaluate('(' + source + ')()')` after the state settles. The probes return local evidence and make no network requests. Avoid collecting sensitive screen content. Where page scripts are unavailable, use accessible snapshots, screenshots and source inspection. Mark any visual or behavioural checks you could not perform.

## Check ownership before editing

Treat findings as candidates. Confirm the rendered element, then trace its owner in source. Count repeated causes once and record affected states. Inspect tiny text, weak contrast, duplicated copy, unexplained badges, repeated primary actions, nested surfaces, decorative gradients, generic icon tiles, excessively long lines and motion without a purpose. Check capped probe results and inspect missed elements manually.

- **Route**. Use existing type and spacing recipes. Replace an unnecessary inner frame with space or a divider. Remove filler, redundant success messages and decorative loops. Name transition properties explicitly. Preserve consequential copy, accessible names, warnings, sample data, real status indicators and useful loading feedback.
- **Shared component or foundation**. Record the responsible `Au*`, prop, recipe or token. Avoid hiding a shared defect behind a route override.
- **Structural**. Explain any reorganisation the screen needs separately. Preserve the route's handlers, destinations, test IDs and field bindings.

For explicitly requested **strong** mode, isolate shared changes in a separate worktree with its own local preview. Check the affected consumers, showcase and foundation rules first. Limit shared changes to the authorised scope, keep component APIs stable and follow the project's token update process for both themes. Run the full design-system check and verify representative consumers. Keep the work local unless the user requests publication.

## Compare and report

Repeat the inventory, probe and screenshots for the same states. Investigate each lost control, destination, field or test ID and restore unintended losses. Check renamed controls against behaviour and replay recipes. Run the project's scoped `ds:check`, type checks and relevant tests, including `states:smoke` for safe affected recipes. Report changes, copy before and after, unresolved shared issues, justified exceptions and verified states. Distinguish inaccessible states from successful comparisons.
