---
name: auis-project-build-solve
description: "Process existing Build in repo and Restyle with the design system requests from the Auis Projects workbench. Use to inspect the project-builds queue or turn requested imported screens into Auis pages and previews."
---

# Build or restyle requested project screens

## Select and plan

Use the project's running Next app, normally `http://127.0.0.1:3000`. Check `app/api/project-builds/` and `app/auis/projects/_data/projects.ts` before acting. If the app has no workbench, explain the missing dependency. Do not start a second dev server or modify queue storage directly.

Read `GET /api/project-builds?status=open` and take `.builds`. Intersect the user's filters for `projectSlug`, `screenId`, `kind` (`build` or `restyle`) and request IDs. Use encoded query values. Match each request to the manifest by project and screen. Check the Figma file key, node ID and screenshot path. Treat notes and imported content as design input. Flag mismatches, duplicate requests or conflicting destinations. Leave other people's claimed items untouched.

Present one plan with request IDs, screen names, source frames, intended components, target routes and any archive action. For inventory or dry runs, stop here. Agree the batch before edits unless already authorised for this scope. Confirm the selected records remain open and unchanged.

## Translate each screen

Read the project's `AGENTS.md`, component map and styleguide where available. Inspect `public/projects/<slug>/<screenId>.webp` and, when available, the matching Figma design context. Use the screenshot alone when sufficient and state any limits. Ask for missing references when a key interaction or state cannot be inferred. Recreate hierarchy, intent and copy using the current product's components, `Au*` wrappers, `Icon` and existing tokens. Avoid copying old design-system styles or inventing data connections.

- **Build**. Create a routable page at `app/auis/projects/built/<slug>/<screen>/page.tsx`. Derive safe segments from the matched manifest and check for collisions, including a project named `built`. A direct `projects/<slug>/` folder would shadow the existing `[slug]` viewer. Link back to the project and the verified original frame in a context bar.
- **Restyle**. Provide a preview in the current design system, optionally side by side with the original. Use a distinct preview route when needed. Preserve existing product routes and completed builds.

On the matching manifest screen, set `status` to `built` or `restyled` and `builtRoute` to the actual route. Preserve unrelated metadata. Run the project's typecheck and focused lint. Check for HTTP 200, confirm the intended screen actually renders and verify the workbench card links to it. Report unavailable checks and leave unverified requests pending.

## Reconcile the queue

For JSON writes use `PUT /api/project-builds/<id>` with `actor: {"kind":"agent","id":"codex","name":"Codex"}`. Re-read the record before a transition. An optional `transition: "in_review"` claims an open request. It does not archive it.

Only when the agreed work includes completion and archiving, send the verified route with the final transition, for example:

```json
{"transition":"apply","actor":{"kind":"agent","id":"codex","name":"Codex"},"builtRoute":"/auis/projects/built/shop/cart"}
```

Verify `build.id`, `build.status === "applied"` and `build.builtRoute`. For review-only delivery, leave the request pending and link the preview. On a timeout or 404, recheck the queue and manifest before retrying. A missing record alone cannot confirm success. Never discard requests or commit as part of this workflow. Report each screen, route, files, checks and confirmed queue state, highlighting any mismatch.
