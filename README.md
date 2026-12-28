<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./plugins/auis-design/assets/mark-dark.svg">
  <img alt="Auis Design" width="60" height="60" src="./plugins/auis-design/assets/mark.svg">
</picture>

# Auis Design for Codex

Build a page with the components your team already uses, compare the paths people take through it, and turn selected review comments into changes you can check in the running product.

[Explore Auis](https://www.auis.design/) · [Try the flow viewer](https://gregoriombp.github.io/auis-ux-flow/#/workspace?tour=1) · [Browse all 31 skills](./plugins/auis-design/skills) · [Report a problem](https://github.com/gregoriombp/auis-design-for-codex/issues)

## Interactive canvas in 1.4.0

[Try the map](https://auis-design-mcp.vercel.app/) · [Run eight MCP checks](https://auis-design-mcp.vercel.app/demo) · [Watch the recording](https://auis-design-mcp.vercel.app/walkthrough.mp4) · [Read the release notes](CHANGELOG.md)

Golden Eye compares journeys on one map, with a sketch of each screen on its card. Hover over the journey picker to preview a path, then select it to walk through each stop. Select a card to open the screen in place, with its states beside it. State Map lays every state out side by side and outlines the ones that are required and missing. Review Bridge opens from the header when a map has pins and prepares a draft for the selected open ones. The [map guide](plugins/auis-design/skills/auis-ux-flow-golden-eye/references/canvas.md) explains the .auis format and how to keep private project data local. Opening a map with the viewer’s file picker keeps its contents in the tab. Only send sanitised maps to the hosted MCP service. The tools never pull a repository, change a queue or publish a comment. The separate local workflows still support authorised project changes.

## Install in Codex

Use a recent Codex CLI with `codex plugin` support. Run these commands from your terminal.

```sh
codex plugin marketplace add gregoriombp/auis-design-for-codex
codex plugin add auis-design@auis
codex plugin list -m auis
```

Start a new session in your project. Ask in your own words or call a skill by name. If a project already has a skill with the same name, select the one under **Auis Design** in the skill picker.

## Try it

**Inspect an existing app**

> Use $auis-cli to check whether this project can run Review Mode. Show the proposed changes without installing anything.

**Map a journey in any codebase**

> Use $auis-ux-flow-golden-eye to compare guest and member checkout. Highlight shared screens and flag missing recovery paths.

**Review an Auis page**

> Use $auis-critique to review the billing page on mobile. Keep findings in chat and show the evidence for each one.

**Complete a review**

> Use $auis-review-bridge-solve to list today's open pins on the billing page. Propose a single plan before editing anything.

## What you get

| Task | Skills |
| --- | --- |
| Start a project | `auis-cli`, `auis-setup`, `auis-brand`, `auis-voice` |
| Maintain the design system | `auis-foundation`, `auis-foundation-update`, `auis-foundation-health`, `auis-audit` |
| Build screens | `auis-component`, `auis-page`, `auis-handoff`, `auis-update-states` |
| Review and refine | `auis-critique`, `auis-affordance-audit`, `auis-ux-writing`, `auis-deslop`, `auis-simplify`, `auis-spotlight`, `auis-motion`, `ux-page-rework`, `prose-sweep` |
| Map journeys | `auis-ux-flow-golden-eye` for offline boards, `auis-flow` for FigJam, `auis-import-figma-flow` for Auis Projects |
| Process feedback | `auis-review-bridge-solve`, `auis-edit-bridge-solve`, `auis-flow-bridge-solve`, `auis-project-build-solve` |
| Maintain existing React Flow hubs | `auis-create-ux-flow`, `auis-create-ux-flow-golden-eye`, `auis-update-ux-flow` |

## Project requirements

Installing the plugin adds skills and their supporting files. It leaves your application and dependencies alone. The offline viewer ships with the plugin. Run its validator with Node.js on reviewed flow data. Figma and FigJam work needs separate access. Queue actions need a running Auis project. Reviewers approve completed work in the inbox.

To start a new full Auis app with Node.js 20 or later, run `npx @auis/cli@latest my-product`. For existing projects, begin with `npx @auis/cli@latest doctor . --json`. See the [Auis CLI reference](https://www.auis.design/docs#cli-reference) for supported modules. The optional remote MCP connection uses HTTPS and needs no account. There are no automatic hooks.

## Keeping the plugin in sync

[Sync Auis skills](https://github.com/gregoriombp/auis-design-for-codex/actions/workflows/sync.yml) checks the public `main` branches of Auis Design and Auis UX Flow every 36 hours. A lightweight check runs at 01:23 and 13:23 UTC. Only every third scheduled slot compares the repositories. Pushes affecting the plugin or sync code still run immediately. You can also select **Run workflow** on GitHub. The [source revisions](sync/sources.json) record the last reviewed baseline. The original repositories stay untouched.

The job prefers Codex-specific instructions and merges independent changes against the previous source. A new or removed skill, a conflict, a change to a combined workflow, or a CLI or licence change goes into `sync/REVIEW.md` on the proposed branch. The job never overwrites a conflicting local adaptation or runs upstream scripts. Equivalent changes reuse the same branch. No changes means no commit.

When the repository allows pull request creation, the job opens a draft. Otherwise, follow the comparison link in the Actions summary. Review the diff, port any remaining changes, update the viewer notices if dependencies changed, and remove `sync/REVIEW.md` once resolved. Check the catalogue and both manifest versions before releasing. The job never approves, merges or publishes a release.

To reproduce a check in a clean checkout, run `python3 scripts/sync.py`. For an offline comparison, pass `--sources /path/to/folder` containing Git checkouts named `AuisDesign` and `auis-ux-flow` with the baseline commits and the desired revisions checked out. Run `python3 scripts/test_sync.py` for the offline tests. The plugin ZIP excludes the workflow, source pins and review files.

## Source and verification

Version 1.4.0 retains the original adaptations of [Auis Design at fa8e3f8](https://github.com/gregoriombp/AuisDesign/tree/fa8e3f8b9131d9956828fa6778797fb46c5c41d2/skills) and [Auis UX Flow at 6de6d30](https://github.com/gregoriombp/auis-ux-flow/tree/6de6d30af132a07974eb2b60814d0623767e3243). Four inactive setup entries are omitted. Overlapping foundation, audit, page and component instructions are consolidated. Figma library mapping and shadcn guidance live in the handoff and component workflows. Live Edit has been adapted for Codex. The standalone journey mapper and CLI workflow are included.

Run `python3 scripts/check.py` with PyYAML installed to check the catalogue, manifests, icons, prompts and local links. Add `--zip` to produce two archives. The regular ZIP contains Codex and portable manifests. The directory ZIP uses only the portable format and the distinct ID `auis-design-canvas` so the original skills-only draft stays intact. Both display Auis Design. The directory package adds the OpenAI authentication declaration required for submission. The CLI package omits that portal-only field because Codex CLI 0.170.0 rejects it. Use the attached Codex ZIP or the current main branch for local installation. For a local install, substitute the absolute path to this checkout for the GitHub name in the first command.

[MIT licence](./LICENSE) · [Viewer dependencies](./plugins/auis-design/skills/auis-ux-flow-golden-eye/assets/THIRD_PARTY_NOTICES.txt) · [Privacy](https://auis-design-mcp.vercel.app/privacy) · [Terms](https://auis-design-mcp.vercel.app/terms)
