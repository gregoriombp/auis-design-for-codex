---
name: auis-brand
description: "Set or update an Auis product’s display name, one-line positioning and logo from the welcome form or supplied assets. Use for product identity in the app shell, separate from voice or theme work."
---

# Apply the product identity

Read the relevant instructions, `PRODUCT_CONTEXT.md`, the implementation of `getBrand()` and `AuLogo`, and any welcome intake at `app/auis/_data/brand.runtime.json`. Check the brief against the current name, positioning and mark. Preserve intentional spelling, casing and any existing fields outside the request. If a tagline is missing, ask only when needed. Use a typeset placeholder solely when requested.

Resolve public-relative marks under the project's public directory. Verify the file format, dimensions, transparent space and contrast in supported themes. For SVG, inspect the viewBox and reject scripts, active handlers and unexpected remote resources. Distinguish a symbol from a full wordmark. Avoid showing the product name twice.

For an approved change, use the existing brand mechanism. In the stock template `GET /api/setup` returns the current brand. The welcome form sends multipart `name`, `tagline` and a non-empty `logo` (SVG, PNG, JPEG or WebP, up to 2 MiB). It replaces `public/assets/brand/logo.<ext>` and writes a gitignored runtime overlay. Protect an existing mark before replacement. Do not re-upload an unchanged mark or edit a shared default to solve a local configuration issue. Trace how the app reads its brand before adding any wiring. Keep server filesystem imports out of client components.

Update the approved identity fields in `PRODUCT_CONTEXT.md` with the public path. Keep the product description, voice and tokens independent. Check the hub, styleguide shell and accessible name at narrow and wide sizes. Report the actual path, render checks and which configuration is local to this checkout.
