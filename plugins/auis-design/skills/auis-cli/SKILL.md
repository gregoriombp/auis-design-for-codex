---
name: auis-cli
description: "Scaffold a new Auis project or diagnose, install or remove Auis modules in an existing app with @auis/cli. Use for CLI compatibility checks and installation previews. For branding a running Auis template, use auis-setup."
---

# Work with the Auis CLI

Identify the target directory and inspect its package manifest, lockfile and Git status first. Installing this plugin does not install Auis into an app. Use a trusted local @auis/cli binary if present. Otherwise, when fetching packages is in scope, use the official package via the project's package manager. Node.js 20 or later is required for CLI 0.5.3. Check the resolved version and help before relying on a flag.

## Choose the operation

- **New product**. Use `npx @auis/cli@latest my-product`, replacing the example with a fresh destination. Respect the requested package manager with `--pm`. Use `--no-git` to avoid initialising Git or creating a commit when unwanted, `--no-install` to defer dependencies, or `--ref` for a requested template revision. Never force a scaffold into an existing project. A directory named after the product is different from the app's display name.
- **Existing app**. Start with `npx @auis/cli@latest doctor . --json`. Summarise the framework, router, layout, package manager, compatible modules and collisions. For a read-only request, stop with the report. If unavailable offline, inspect these files manually and say which checks remain unverified.
- **Add Review Mode**. For a compatible Next.js App Router project, run `npx @auis/cli@latest init . --only review --dry-run`. Inspect planned routes, layout, manifest, dependencies, lockfile and ignore rules. If a route already exists, identify its owner and preserve it. When installation is requested, apply the same selection without `--dry-run`. Check the resulting diff, build or typecheck and verify the review control locally. Version 0.5.3 only installs Review Mode into an existing app. State, Edit, styleguide and flows are available in the full template. Check newer versions for changes.
- **Remove a previous installation**. Inspect `.auis/manifest.json` for ownership and modified files. For an explicit removal request, use `npx @auis/cli@latest uninstall .` and preserve comment backups. Report conflicts. Do not add `--purge` or `--force` as a workaround.

Report the actual version, target, completed steps, what changed and what was only previewed. For a new full project, check its documented dev command and the welcome route before starting product setup.
