---
name: auis-spotlight
description: "Make a specific Auis section, selection or focal action more prominent using existing visual hierarchy, typography, spacing and components while preserving the rest of the screen."
---

# Auis Spotlight

Locate the target in the request, screenshot or route. If the target is ambiguous, resolve it before editing. Treat the surrounding layout and behaviour as fixed unless the user includes them. For advice alone, return the proposed treatment.

## Choose the focal point

Read the local component map and type recipes in `app/globals.css`. Compare the section with a strong neighbouring example. Identify what currently competes with the intended focal point. Use the screen's purpose to set the emphasis.

- On a dashboard, editor or form, prioritise the next action or current state.
- On a landing page, welcome or celebration, let the evidence, work or result carry the emphasis.
- On a reading surface, strengthen the entry point and scan order.

## Work within the target

Choose one decisive change in composition, scale, contrast or rhythm. Reduce competing emphasis inside the section. Check the structure at a glance with text blurred or mentally removed. The intended focal point should still be apparent.

Use actual project recipes such as `display-*`, `body-*` and `au-eyebrow`, established `Au*` variants and the `Icon` scale. Where supported, an active selection can use paired `--bg-inverse` and `--fg-on-inverse` tokens alongside a non-colour cue. Keep brand treatments in the roles the foundation defines. Preserve real copy, data, assets and action bindings unless replacements are requested. Surface missing assets or tokens instead of inventing them.

## Check the result

Compare before and after at desktop and narrow widths, in both supported themes and relevant variants from `lib/auis-states/registry.ts`. Check wrapping, contrast, focus, selection and action behaviour. Confirm the diff and rendered neighbours are unchanged outside the target. Run available type and scoped design-system checks. Explain what now attracts attention and why, plus any unverified states.
