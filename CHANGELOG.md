# Release notes

## 1.3.0 · 26 December 2026

- Golden Eye opens on the canvas. `auis-ux-flow` is now `auis-ux-flow-golden-eye`, so a request for a golden eye reaches the standalone map instead of the hub page workflow. `$auis-ux-flow` still works when called by name and will be removed in a later version.
- The skill no longer creates a page, route or file in the project unless asked. It asks before a map built from the project is sent to the hosted canvas, and offers a local .auis file or the offline board instead.
- Ten workflows that need a full Auis project now run only when called by name: `auis-setup`, `auis-brand`, `auis-update-states`, `auis-create-ux-flow`, `auis-create-ux-flow-golden-eye`, `auis-update-ux-flow`, `auis-import-figma-flow`, `auis-project-build-solve`, `auis-review-bridge-solve` and `auis-flow-bridge-solve`. A project created with Auis keeps its own copy of each, which still starts without being named.
- MCP tools, the .auis format, permissions and data handling are unchanged. The plugin still has 31 workflows.

## 1.2.0 · 21 December 2026

- The canvas now uses the colours, Geist typeface, icons and controls of Auis Design for Mac, in light and dark.
- One journey picker replaces the row of pills. Hover, focus or tap to open it. Each row previews its path on the map, and a selected journey can be walked stop by stop. All 12 supported journeys now have their own colour.
- Golden Eye has a new layout engine. Connections run between cards instead of behind them, shared connections show one line per journey and revisits are dashed.
- Zoom follows the pointer. A minimap appears when part of the map is off screen, cards can be rearranged by hand and titles stay readable when zoomed out. Panels leave room for the host’s message box in full screen.
- The plugin listing and the canvas link to [www.auis.design](https://www.auis.design/).
- MCP tools, the .auis format and data handling are unchanged. The published viewer address stays the same, so 1.1.0 installations also receive the new canvas.

## 1.1.0 · 9 December 2026

- Golden Eye shows ordered journeys on a shared canvas. Filter paths, inspect intersections and trace revisits.
- State Map compares observed states with explicit requirements. It reports missing states and keeps screens with no requirements out of coverage counts.
- Review Bridge prepares a draft for chosen open pins. Import comments from a local Auis v3 project or create pins in the viewer. Export a copy to keep local edits.
- The remote MCP service accepts a sanitised map or the built-in fictional workspace and requires no authentication. The plugin remains free with no purchases. Its 31 local workflows are still available.
- The new .auis file format contains JSON. Embedding and direct file viewing depend on host support. The browser demo calls the same MCP tools and loads their HTML resource. It does not test language model routing or claim native host approval.

[Walkthrough](https://auis-design-mcp.vercel.app/walkthrough.mp4) · [Interactive tests](https://auis-design-mcp.vercel.app/demo) · [Privacy](https://auis-design-mcp.vercel.app/privacy)

## 1.0.0

Initial adaptation of 31 Auis workflows for Codex with a standalone offline viewer and a separate repository for reviewed upstream updates.
