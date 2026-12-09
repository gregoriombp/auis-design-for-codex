---
name: auis-foundation-update
description: "Add or adjust specific Auis tokens, fill gaps in a scale or tokenise repeated values in an existing foundation. Use for an incremental change with known scope, including approved fixes from a foundation health report."
---

# Change an existing token set

Read the requested delta alongside the project's token rules, `docs/component-map.md`, relevant foundation pages and token blocks in `app/globals.css` or its actual equivalent. If no foundation exists, establish whether the user wants initial setup with `auis-foundation`. Keep a diagnostic request read-only.

## Trace the change

Search by value, semantic role and utility name. Follow `var()` references, aliases, theme overrides, CSS and JSX consumers, and composed utilities such as `body-*`, `display-*`, `caption` and `au-eyebrow`. Prefer an existing token when its meaning matches. Two unrelated roles may legitimately share today's value.

Classify each proposed delta and its affected consumers.

- **Safe** covers a new unused token, a compatible alias or documentation with no visual change. Apply within the requested scope.
- **Needs review** covers changing a value in use, choosing an unknown step or revising a scale. Show before and after values, affected themes and representative consumers. Resolve any unapproved visual decision with the user.
- **Breaking** covers removing or renaming a used token. Require explicit authorisation for that migration, identify downstream users and prefer a compatibility alias where feasible. Keep unrelated changes separate.

## Edit and verify

- Patch the relevant declarations in place. Preserve unrelated CSS, ordering and custom rules. Fit new colours into the project's approved palette families. Keep literals in the primitive layer.
- For Tailwind v4, align a primitive's `@theme` utility channel (`--color-au-*`) with its `:root` variable channel (`--au-*`). Reference semantic roles through live variables, checking `.dark` inheritance and overrides. Match existing dimensional, type, radius, shadow or motion conventions where applicable. Avoid creating a parallel ramp for a single alias.
- Document the changed vocabulary in the project map and relevant styleguide example. Migrate call sites only within the requested scope.
- Re-resolve aliases in light and dark, check affected colour pairs or type metrics and run available `typecheck` and `ds:check` scripts. When a value in use changes, inspect a rendered consumer and the foundation sample if possible. Distinguish existing warnings from new ones.

Summarise token names, old and new values with units, impact, checks and any deferred changes.
