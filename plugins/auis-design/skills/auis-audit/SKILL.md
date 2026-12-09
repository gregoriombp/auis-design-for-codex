---
name: auis-audit
description: "Audit Auis design-system consistency or styleguide coverage across a file, route, folder or repository. Find missing showcases, broken navigation, duplicate components, raw primitive imports and token misuse. For a palette-only diagnosis use auis-foundation-health."
---

# Audit design-system coverage

Default to a report. Respect the requested scan target, project instructions and any explicit request to fix a particular class of issues. Read `docs/component-map.md` when present. Locate the actual app root, aliases in tsconfig or jsconfig and `components.json`, the global CSS and the styleguide. Exclude generated, dependency, build, fixture and private bridge data directories.

## Compare implementation and documentation

1. Inventory exported and used React components, including default and named exports, re-exports, aliases, relative imports and repeated page-local UI. Use the resolved file and export as identity. For example, `AuField` may be exported from `AuInput.tsx`. Keep identical names from different modules separate. Record definition and consumer locations.
2. Separate official `components/ui/Au*` wrappers, their lowercase shadcn primitives, product components, and feature-local modules. Inspect legacy root components for reuse or duplication. A feature module consuming a wrapper and the isolated `kit/ui` review chrome do not automatically need product showcases. Flag direct primitive consumption in product code where the project expects wrappers.
3. Inventory actual showcase pages under `app/auis/styleguide/components/`, family hubs and child entries in `app/auis/styleguide/navigation.ts`, plus any existing registry. Check that each link resolves, each example renders the intended export, and each family member is reachable without duplicate top-level navigation. Respect legacy URLs. If no styleguide exists, report that structural gap once and give the inventory separately.
4. Classify each eligible component once as covered, showcase without navigation, listing without a working example, or missing. A rendered family example counts. Report possible orphans only after checking outside the limited scan, or label them unused in the scanned scope. Keep ambiguous dynamic imports separate from confirmed gaps.
5. For a consistency audit, also check page imports of showcase code, public prop mismatches, hardcoded colours or arbitrary design values, missing or divergent CSS variables, icon bypasses and hand-built overlays. Cross-check with the project's `ds:check` when available. In Auis, exit 2 reports findings and 1 means the scan failed.

## Close the audit

Give the scope and denominator, counts by status, and prioritised findings with file locations, evidence and the smallest concrete remedy. Separate unverified cases and pre-existing debt. Avoid percentages if the eligible set is unknown.

If fixes are requested, limit them to the agreed scope. Repair imports, examples and navigation against the real component API. Use the established showcase tree and family structure. Avoid moving, deleting or renaming components as a side effect. Route token changes through the foundation workflow. Re-scan affected coverage, run focused lint and type checks where available, and report remaining issues.
