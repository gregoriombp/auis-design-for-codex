---
name: auis-update-states
description: "Inspect State Map coverage or register, repair or remove Auis State Mode screens, URL axes, preview paths and replayable interactions when a route changes or a scenario is missing from /auis/states."
---

# Auis State Mode

## State Map

When asked for a visual State Map or a coverage check, read the [canvas guide](../auis-ux-flow-golden-eye/references/canvas.md). Derive observed labels from verified variants. Compare them only against explicit requirements and report unassessed screens separately. Do not modify the registry for a coverage-only request.

Treat the URL as the source of truth. Compare the route, its actual scenario unions and parsers with `SCREEN_STATES` in `lib/auis-states/registry.ts`. Read the local types, the State Mode section of `AUIS.md` and, if present, `app/auis/states/example/`. Diagnose only when the user asks why a scenario is missing. If the project lacks State Mode, identify that prerequisite before proposing a registry.

## Register reproducible states

1. Match the existing rendering pattern. On a thin server page, map `searchParams` to initial props and key the client by the relevant parameters. On a client page, derive the scenario during render with `useScreenStateOverride(param, parse)` under `Suspense`. Avoid a stale copy in local state. For a wizard that mirrors its live step into the URL, check `docs/screen-url-mapping.md` and derive the key with `useMirroredScenario`. Reuse the root provider and `FlowStateDriver`.
2. Keep one `ScreenStatesEntry` per screen, with `pattern`, `screenLabel`, `axes` and optional `interactions` and `previewPath`. The first match wins. Put specific patterns before dynamic ones. Provide a real, safe `previewPath` for routes with dynamic segments or required queries.
3. Map each independent axis to one query parameter using `{ param, label, defaultValue, options }`. A missing or unknown value parses to the real default. Selecting the default removes the parameter. Prefer `axisFromRecord<ScreenUnion>` for exhaustive labels. Reuse shared axes by reference. Use an explicit ordered options array if numeric keys would reorder the values. Follow the registry's language and use concrete labels.
4. For suspended states such as menus, use a reversible `?ge=` recipe supported by the driver. `t:New item` matches a clickable label, `c:<selector>` targets a selector and `w:<ms>` waits. Join steps with `>>` and encode the query value once. Verify the actual target and side effects before replay. Never register a recipe that submits, deletes or changes real data. A transient toast alone is not an axis.
5. Remove dead entries for deleted or redirected routes. Reconcile an obsolete scenario with its union and parser only after confirming it is no longer used. Keep product coverage separate from builder demonstrations under `/auis/*`.

## Verify the matrix

Run available `npm run typecheck`, `npm run states:list -- <route>` and `npm run states:smoke -- --only "<screen>"` checks against the correct app. Inspect the card and matrix at `/auis/states`. Exercise the clean URL, affected variants and a combined deep link. At top level click **Replay** for a safe `?ge=` link. Matrix frames with `?chrome=0` normally replay automatically. For mirrored screens verify that the toolbar follows the live step, every axis refreshes, and exit clears overrides including `ge`.

Report changed screens, added or removed scenarios, recipes, rendering pattern and observed counts of axes, states and interactions. Distinguish a compiled registry from a successful browser replay.
