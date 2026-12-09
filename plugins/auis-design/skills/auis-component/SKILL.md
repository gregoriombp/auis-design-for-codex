---
name: auis-component
description: "Create, extend or register a reusable Auis UI component, including a shadcn wrapper, variants, accessible interactions and a live styleguide example. Use for shared component work or an existing Au component API, rather than a whole product page."
---

# Build a reusable component

Read the project's instructions, `docs/component-map.md` when available, the relevant tokens, neighbouring components, existing call sites and styleguide conventions. Resolve aliases from project configuration. Establish what behaviour and accessibility semantics the component must provide before choosing its name.

## Find the smallest implementation

- Search by intent and export in `components/ui/Au*`, the product's own library, feature modules and existing primitives. The Auis builder provides reusable controls and patterns. Product-specific pieces may still be absent. Reuse an exact match, extend a close one, or compose existing controls before creating a new primitive. A simple tag might already be `AuPill`.
- Inspect the relevant shadcn registry entry and examples through available registry tools or the project CLI. Check existing files before installing. When a missing primitive is required, use the project's package manager and configured registry, for example `npx shadcn@latest add dropdown-menu`. Review generated files and dependency changes, preserving local modifications. A missing registry connection is no reason to guess exports.
- For a shared Auis component, use a named PascalCase export in `components/ui/Au<Name>.tsx`. Wrap the lowercase primitive when available. Keep page-specific modules in their existing feature boundary. Preserve existing props, refs, controlled and uncontrolled behaviour, callbacks, keyboard support and focus management. Check consumers before changing a public contract.

## Compose and document

Use typed props, the project's class merger, semantic tokens and existing motion conventions. Report any missing token. Use Material Symbols through `Icon` in the Auis baseline and pass product marks as assets or props. Keep control dimensions stable across loading, disabled and error states. For overlays preserve the primitive's enter and exit lifecycle, focus return and reduced-motion handling.

Create or update a working example in the established styleguide. For a new `AuDropdownMenu`, the default path is `app/auis/styleguide/components/au-dropdown-menu/page.tsx`. Preserve existing URLs. Show realistic usage, variants, sizes, relevant states and keyboard behaviour before longer guidance on imports, props, tokens and appropriate use.

Update `app/auis/styleguide/navigation.ts` with a descriptive label and maintain the component map and any existing registry. Group related implementations under one family entry with children and inline examples on the parent page. If the host lacks a styleguide, report the gap and keep unrelated scaffolding outside the component change.

## Verify

Run available focused tests, lint, type checks and `ds:check` on affected files. Exercise the example and a representative consumer, including keyboard-only use, accessible names and relevant theme or state changes. Summarise reuse or installation, public API impact, showcase URL, validation and unresolved gaps.
