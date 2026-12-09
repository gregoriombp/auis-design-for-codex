---
name: auis-import-figma-flow
description: "Import a Figma page or section as ordered screenshot cards in an Auis Projects workbench. Use for a navigable screen reference under /auis/projects, separate from diagramming, restyling or implementing the screens."
---

# Import a Figma project

Check read access through the available Figma integration and inspect `app/auis/projects/_data/projects.ts`, its `Project` type and current entries. If the workbench is missing, describe that dependency before proposing a different deliverable. For a local .fig file, request a readable Figma link or exported frames. Avoid uploading a private design to another service.

1. Parse the file key and node from the design URL. Convert numeric node IDs such as `929-29942` to `929:29942`. Inspect metadata to find the requested section or page. If the link selects a child element, establish the correct parent before expanding scope.
2. Inventory the actual screen frames by section, step, name, node ID and dimensions. Exclude nested controls and decorations. Use prototype order and frame names where available. Clarify uncertain boundaries before a large export. If the user specified the complete set, proceed within it.
3. Choose a unique, path-safe slug other than `built`. For an update, reconcile existing entries by file key and node ID, preserving build status, routes and annotations. A similarly named project may be unrelated.
4. Export frames in bounded batches, typically up to 1280 px on the longest side. Save each result promptly to a distinct file in `public/projects/<slug>/`. Use the numeric frame ID with colons replaced by hyphens. Prefer WebP at quality 82 when supported, otherwise keep PNG. Verify each image's dimensions and format. Never persist temporary asset URLs or credentials. These files can become public when the application deploys. Flag sensitive screens before exposing them.
5. Follow the local schema for `PROJECTS`. Record file key, node, source URL, import and update dates. Set stable screen IDs, order, section, step, label, actual image dimensions and `/projects/<slug>/<id>.<extension>` thumbnails. New screens start as `imported`. Omit failed exports from the manifest and report them. Set the Projects hub card to `ready` in `app/auis/page.tsx` only when needed and a usable project exists.

Compare the inventory, thumbnails and manifest one to one. Report orphans without deleting unrelated files. Run the project's type check and inspect the hub, project gallery, section counts and image responses on the existing development server where available. Return the project route, imported totals, source selection and any failures. Leave design tokens, build requests and Figma originals untouched.
