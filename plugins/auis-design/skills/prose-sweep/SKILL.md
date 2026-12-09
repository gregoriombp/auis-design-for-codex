---
name: prose-sweep
description: "Audit redundant comments and JSDoc in JavaScript or TypeScript source. Remove or compress them only when requested. Excludes interface copy and product documentation."
---

# Review source comments

From the target repository root, run `node "<skill-directory>/scripts/rank.mjs" [relative paths...]` using the bundled [ranker](scripts/rank.mjs). Replace the placeholder with this skill's own directory. With no paths the script looks in app, components, lib, src and scripts. It reads source and prints candidate paths and counts. If Node is unavailable, review the named files directly.

Check the working diff. Inspect candidate blocks in context. Comment density is a search aid, not a reason to delete text.

- Keep invariants the type cannot express, public API contracts, licences, tool directives, ordering constraints and non-obvious workarounds.
- Cut redundant paraphrases of identifiers or implementation, obvious examples and decorative separators.
- Compress a long explanation when one precise invariant covers it.
- Skip generated output, dependencies, vendored code, live feedback data and unrelated modifications. Keep uncertain cases.

Report significant candidates by file, line and decision. A review stops there. When asked to edit, restrict the diff to approved comment blocks, preserve directives and line-sensitive behaviour, then run focused lint and type checks. Report edits and any residual uncertainty.
