---
name: auis-critique
description: "Review the design, usability and accessibility of an Auis route. Score the experience, verify findings and optionally file open Review Mode pins when requested. Keep product code unchanged."
---

# Auis Critique

Identify the route, target user, primary task and available evidence. Read project instructions, `docs/component-map.md`, the route and its local components. Use `PRODUCT_CONTEXT.md` for voice only where the template has been filled in. Find registered scenarios in `lib/auis-states/registry.ts`. Exclude Auis builder controls from the product review.

## Review the experience first

Classify the main purpose. **Persuade** needs a clear value proposition and next action. **Operate** needs efficient tasks, visible state and recovery. **Read** needs scanning, navigation and return paths. **Experience** puts the work itself in focus.

Walk the rendered route at the intended size, using 1440 × 900 as a desktop fallback. Inspect keyboard and pointer behaviour, relevant mobile views, menus, dialogs and safe loading, empty, error and permission variants. Use a test environment for consequential actions. Without browser access, review the supplied screenshot or code, label the limits and leave unobserved behaviour unscored.

Before automated checks, score hierarchy, primary task, design-system consistency, product character, states, copy and navigation. Use 4 for clear success, 3 for polish, 2 for friction with a workaround, 1 for serious difficulty and 0 for broken. Mark inapplicable or unseen criteria separately. Support each score of 2 or less with a specific observation.

## Verify independently

- Where present, run `node scripts/ds-check.mjs <route files> --json` on the page and local feature components. Exit 2 means findings, 1 means scan failure. Respect documented suppressions. Check the actual `Au*` implementation or token before proposing a fix.
- If an authorised test browser supports page scripts, use [the diagnostic probe](scripts/critique-probe.js) as a single browser function in each relevant state. In an existing Playwright test use `await page.evaluate('(' + probeSource + ')()')`, where `probeSource` is the trusted bundled file. It inspects rendered text and controls and stores captures in the current page. Otherwise inspect the accessibility tree and computed styles where available. Skip the probe on sensitive pages.
- Check accessible names, field labels, image alternatives, heading structure, keyboard access and focus return. Treat targets under 24 × 24 CSS pixels as candidates subject to spacing and other exceptions. Verify text contrast against the actual background, generally 4.5:1 or 3:1 for large text. Check uncertain gradients, opacity, disabled states and decorative content manually. A probe cannot establish full compliance.

## Return actionable findings

Combine repeated causes. Rank blockers P0, serious friction or confirmed accessibility failures P1, avoidable friction P2 and polish P3. Give each finding a location, observed behaviour, user impact, concrete correction and measurement or source line. State which routes, states and viewports were verified, then give the scorecard and limitations.

Only if the user has authorised filing pins, follow [Review Mode pinning](references/pins.md). Otherwise return findings in chat. Leave fixes and status changes to a separate request.
