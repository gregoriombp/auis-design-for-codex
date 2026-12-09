---
name: auis-setup
description: "Guide first-run setup in a cloned Auis template or resume after /auis/welcome. Coordinate brand, design tokens and product voice without redoing completed work."
---

# Set up an Auis product

Read project instructions, the component map if available, `PRODUCT_CONTEXT.md`, the existing theme and `app/auis/_data/brand.runtime.json` if present. Look for the actual welcome route. A project with only the Review Mode package has no full welcome flow. For installation work, use the Auis CLI workflow instead.

Build a brief status list for identity, visual foundation and voice. Respect the user's selected subset. For guided setup, show each outcome before moving to the next decision. Reuse explicit choices, flag conflicts and ask only for facts or decisions that affect the result.

1. **Identity**. Follow `auis-brand` with the name, tagline and public logo path from the welcome form or the brief. If absent, collect missing input directly or use `/auis/welcome`.
2. **Visual foundation**. Follow `auis-foundation` with the approved visual reference. Use the mark as colour evidence only when appropriate. If tokens already exist, prefer `auis-foundation-health` for inspection and `auis-foundation-update` for a requested narrow change.
3. **Product language**. Follow `auis-voice` with real labels, errors and examples. The tagline alone is insufficient evidence of product voice.

The current template sets `configured: true` when `POST /api/setup` saves the brand. It does not track the other two phases. Check the project's implementation before changing state. Do not submit the form again to dismiss a card or manufacture a completion flag.

Verify the rendered brand, a themed sample and the populated language and vocabulary sections independently. Report what is ready, what remains undecided and the first useful component or page to build.
