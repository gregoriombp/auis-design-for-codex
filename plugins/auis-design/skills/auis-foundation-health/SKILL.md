---
name: auis-foundation-health
description: "Inspect Auis design tokens without editing them. Use for palette coverage, contrast in light and dark themes, divergent CSS variables, font loading or typography drift. Use auis-audit for component and showcase coverage."
---

# Diagnose the foundation

Keep this check read-only. Inspect the foundation CSS, its imports and the font loading path in the app layout. Use the local contract for supported themes, families and type recipes. Do not infer product-wide coverage from a token audit.

## Check the three layers

1. **Primitive scale.** Compare `--color-au-{family}-{step}` in `@theme` with `--au-{family}-{step}` in `:root` after resolving references. The neutral Auis baseline uses gray, blue, emerald, red, purple, amber, pink, lime, slate and teal, with 100 through 1200 in hundreds. Steps 25, 50 and 150 are optional. Exclude black, white and separate chart or illustration palettes. Group absent steps and missing or inconsistent mirrors by family. Adapt to intentional local scales.
2. **Semantic roles.** Trace foreground, background, border, accent and ring references through each theme. Check undefined variables, cycles, fallbacks, loose colour literals and redundant parallel scales. A shadcn compatibility alias such as `--foreground: var(--fg-primary)` is expected. A second ramp mapping every step to an existing role warrants investigation.
3. **Consumers.** Check that utility names expose the right semantic role in both themes. A fixed light colour in the utility channel can bypass the dark override even when a correct variable exists.

## Measure existing pairs

For a full Auis check, evaluate `fg-primary`, `fg-secondary`, `fg-tertiary` and `fg-muted` on `bg-canvas`, plus `fg-on-inverse` on `bg-inverse`, in light and dark where defined. For a narrower request use the named pairs. Resolve actual colours and composite transparency on the real background. Mark unresolved pairs as unmeasured.

Calculate WCAG contrast from relative sRGB luminance. For each channel normalised to 0–1 use `c/12.92` at or below 0.04045 and `((c+0.055)/1.055)^2.4` otherwise. Weight linear channels by 0.2126, 0.7152 and 0.0722, then divide the lighter luminance plus 0.05 by the darker plus 0.05. Compare unrounded values against 4.5:1 for normal text or 3:1 for confirmed large text. Identify documented disabled or decorative exemptions separately.

Where an APCA calculator is available, pass text first, record its version and signed Lc, and flag absolute Lc below 60 as an Auis review signal. Keep this distinct from WCAG conformance. If unavailable, state that limitation. Show passing and failing results by role and theme.

## Check type and report

Check authored sizes, line heights, embedded colour in type recipes, and actual font sources including local faces and system fallbacks. Compare stacks, available weights and restricted display or mono use with project rules. The Auis defaults flag undocumented sizes below 12px, body leading below 1.5 and fixed pixel sizes that ignore browser font preferences. These are house rules. Retain documented exceptions.

Report checked coverage and findings with file locations, actual values and likely impact. Mark documentation-only corrections **safe**, visual decisions **needs review**, and unavoidable removals of used names **breaking**. Record unknown usage instead of assuming a name is safe to delete. Leave replacement values and implementation for a separately authorised `auis-foundation-update`.
