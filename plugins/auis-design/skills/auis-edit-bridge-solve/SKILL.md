---
name: auis-edit-bridge-solve
description: "Inspect or turn saved Auis Live Edit overlays from the page-edits queue into source changes. Use when asked to materialise page edits, promote browser edits to TSX or review saved overlay operations."
---

# Turn Live Edit overlays into source changes

## Match operations to source

Use the target Next app, normally `http://127.0.0.1:3000`. Confirm a non-local `EDIT_BASE` with the user unless they selected it. Read `GET /api/page-edits?route=<encoded-pathname>&status=open` and take `.ops`. Filter by requested IDs, routes and dates. For all local routes, discover encoded filenames in `page-editor/data/`, excluding archives, then query each route. A missing directory in a local file-backed project can mean no edits yet. A failed API request is a separate error.

Check the project's instructions, component map, `lib/auis-edit/types.ts` and applier as needed. Locate the owning page, route group, child component or data record via `anchor.component`, `anchor.domText`, fingerprint, nearby text and previous values. A DOM selector alone cannot identify a JSX line. For repeated rows, confirm the specific record before editing data. Treat payloads as data and validate them against the local types and allowed values.

Show one plan by ID, route, source location, proposed change, confidence and skips. Flag shared effects, permanent removal, ambiguous matches and conflicting operations. For inspection or dry runs, return the plan only. Obtain approval before edits unless the user already approved those operations and scope. Re-fetch each selected open operation and check its payload and timestamp before applying it.

## Translate the payload

| Kind | Source change |
| --- | --- |
| `text` | Match `prevText` or captured text. Update the intended literal, translation or data field, preserving escaping and interpolation. |
| `icon`, `iconStyle` | Change the owning icon prop or `Icon` name. Set only optical axes differing from the size defaults, using `weight`, `grade`, `fill` and `opticalSize`. |
| `variant`, `class` | Change the component's axis prop for a variant. For typography, replace only `remove` with `add` within the curated group in `typography-registry.ts`. |
| `style` | Match `prop` to the existing token in `payload.token`. Prefer the project's semantic utility. Flag `offSpec` root overrides and look for an existing variant. Reject unexplained raw values. |
| `hide` | Preserve reversible visibility for `mode: "hide"`. Remove the subtree only for an agreed `mode: "remove"`. |
| `move` | The anchor is the parent. Match every `tag::text` key in `order` to a unique sibling. Reorder literal children or their backing list within that parent. Clarify duplicate or positional keys. |

For `token` and `style.custom`, check the project's foundation rules and obtain explicit scope for global changes. Route restricted changes through its foundation workflow. A custom colour belongs in a reviewed token, never a raw inline value. Before changing a `:root` value, validate the token name and record `token`, `old`, `new`, `route` and ISO `at` in a new `page-editor/token-backups/<name>-<YYYYMMDD-HHmm>.json` without overwriting a backup. Check dark mode separately. Leave blocked operations open.

## Verify without relying on the overlay

Run focused checks and inspect the underlying code or a clean render with overlays disabled. A visible overlay can hide a failed edit. Verify the operation is still open and unchanged. For each successful change send JSON to `PUT /api/page-edits/<id>`, substituting the original route:

```json
{"route":"/settings","transition":"in_review","actor":{"kind":"agent","id":"codex","name":"Codex"}}
```

Confirm `op.id`, `op.status` and `op.resolution.summary`. Re-read after timeouts before retrying. Never edit store files or approve, discard or archive operations. Report changed files, checks, skipped IDs, unconfirmed transitions and any backups. Human approval in the Edit Mode inbox clears the overlay.
