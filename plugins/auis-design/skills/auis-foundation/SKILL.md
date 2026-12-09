---
name: auis-foundation
description: "Establish an Auis design system or deliberately re-theme it from a screenshot, Figma file, design brief or other reference. Use for a full token foundation and its styleguide. For a limited token change, use auis-foundation-update."
---

# Establish the design foundation

Determine the target app and the source of its visual decisions. Read the applicable project instructions and, where present, `docs/component-map.md`, `components.json`, the global CSS, layout and current styleguide. Locate the actual router, package manager, CSS entry point, Tailwind version, alias paths and font loader. In a monorepo, work in the selected app.

## Interpret the reference

Use available design variables or inspect the supplied reference at its original size. Record observed values separately from inferences. Group repeated surfaces and controls by purpose before naming tokens. Identify foreground and surface pairs, borders, interaction and focus colours, status semantics, type hierarchy and leading, spacing rhythm, corner radii, elevation and motion. Check brand accents against their actual backgrounds. A decorative colour in one illustration need not become a product token.

If the reference is inaccessible, use a supplied export or an existing product theme with the user's agreement. If a visual source is essential and absent, request it. A request for a neutral Auis baseline can proceed without an external design. For an extraction or proposal only, return the mapping and stop before writing.

## Apply the system

1. Reuse the existing foundation and preserve independent styles, imports, variant rules, animations and customisations. For a re-theme, identify the consumers of changes to established roles. Show consequential differences and obtain a decision on any visual overhaul or breaking migration outside the authorised scope.
2. In a new Next.js app, check shadcn aliases, the `cn` helper and CSS variables. If initialisation is part of the task and missing, use the project's tooling or `npx shadcn@latest init` with CSS variables. Review the generated diff before integrating it. Add only primitives needed by the requested examples. In an established app retain its configuration and component APIs.
3. Keep three layers. Define palette and dimension primitives, assign semantic roles such as `--bg-canvas`, `--fg-primary` and `--accent-brand`, then map shadcn aliases such as `--background`, `--foreground` and `--primary` to those roles. Include matching foregrounds, form, ring and feedback roles as applicable. In the Auis Tailwind v4 baseline, mirror `--color-au-<family>-<step>` in `@theme` with `--au-<family>-<step>` in `:root`. Expose semantic utilities by live variable reference and apply dark overrides at the role layer. Follow the actual scale and theme selectors. On v3, maintain the existing config mappings.
4. Bind type recipes to loaded font families and supported weights. Keep colour outside type recipes so the same style works on inverse surfaces. Preserve reduced-motion behaviour.
5. In the App Router, maintain one `app/auis/styleguide/` tree, accounting for `src/` or an existing alternative. Use its layout, landing page, `navigation.ts` and relevant `foundation/` pages. Show rendered samples, token names, light and dark values, usage, utilities and alias mappings. Derive examples from the live CSS where possible. Update the token vocabulary in the existing component map. Keep any existing showcase URLs stable.

## Verify

Run available type, lint and design-system checks. Inspect rendered samples in each supported theme, including focus, foreground contrast and font loading. Check a representative consumer after a re-theme. Report the styleguide URL, changed token families, inferred choices, preserved values, checks and any outstanding decisions.
