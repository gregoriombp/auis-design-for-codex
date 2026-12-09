---
name: auis-page
description: "Build or substantially rework a product page in an Auis project from a brief, screenshot, wireframe or Figma reference. Use for a working route with responsive layout, controls and real states. Use auis-component for a single shared control."
---

# Implement a product screen

Locate the actual target route, router and layout. Read applicable project instructions, `docs/component-map.md`, the relevant sections of `PRODUCT_CONTEXT.md` and nearby feature modules where available. Check the app's providers, data access, permissions, links and existing tests. Preserve the user's requested scope, including any restriction to a proposal, a prototype or a visual change.

## Map the design

Inspect the source at the available breakpoints. Identify the primary task, content order, navigation, actions, repeated regions, overlays and responsive behaviour. If an external reference cannot be inspected, work from supplied evidence and identify any missing design detail that materially affects implementation.

Map each section to a real export or feature module. Confirm props and behaviour in code. The builder's `Au*` controls and optional patterns do not imply a product shell already exists. Prefer the current product layout and feature components, then compose existing primitives. Examples in the Auis baseline include `AuField` from `AuInput` for a labelled field, `AuStatCard` for a single metric and `AuTable` for static data. Sorting or bulk selection needs its own logic.

Use `auis-component` for genuinely missing reusable UI, with its showcase and navigation entry. Keep single-use feature logic near the route. If only part of Auis is installed, use the project's verified equivalents and report missing capabilities. Avoid introducing a second design system.

## Build the route

- Follow local file placement, for example `app/<segment>/page.tsx`. Keep product routes outside the builder namespace unless the requested screen belongs to it. Preserve server and client boundaries, routing state and existing accessibility semantics.
- Use semantic tokens, established type recipes and the project's `Icon` component. Report missing tokens. Use `AuModal`, `AuSheet` or `AuDropdownMenu` for the corresponding overlays when available. Preserve their close animations and keyboard focus. For a multi-step modal, check support for `stepKey`.
- Connect each control to actual state, navigation or a supported action. Include relevant loading, empty, error, success and permission states. Preserve user input on recoverable errors. Clearly identify any prototype data or unavailable integration. Match the product's language and vocabulary.
- Update existing navigation or route metadata when the screen should be discoverable. For new or changed State Mode journeys, follow the project's `auis-update-states` workflow where available. Check that shared components used by the route remain discoverable in the styleguide.

## Verify the user journey

Run available type checks, focused lint, tests and `ds:check`. For visual work inspect the rendered page at narrow and wide widths, compare against the reference, and exercise the main interaction plus an alternate state with safe test data. Check keyboard order, focus return, overflow and long labels. Avoid triggering live transactions. Report the route, new or reused components, working states, checks and any unverified behaviour.
