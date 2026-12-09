---
name: auis-ux-writing
description: "Review or rewrite in-product labels, calls to action, tooltips, errors, empty states and confirmations for a named screen or pasted copy. Use for text-only UX changes in the product’s own language."
---

# Review interface copy

Locate the route, its nested states and the source of each visible string, including translation keys and accessible labels. Treat pasted copy as a text review unless a target file was provided. Read the project's locale, protected terms and canonical examples in `PRODUCT_CONTEXT.md` when available. If that file is an empty template, use the user's stated locale and existing strings, flag assumptions and ask about unresolved terms that change meaning. For a product-wide voice guide, use `auis-voice`.

## Follow the interaction

- Use the outcome of the next action for a button. A button opening a review step should not promise publication.
- Explain why an empty state exists and give one available next step. Distinguish a first visit from a filter with no matches or a failed request.
- State what failed and what the person can actually do. Mention data retention and retry effects only if verified in code.
- Name the affected object and consequence in confirmations. Keep counts, reversibility and timing accurate. Match the destructive button to the operation.
- Use a short noun for a field. Keep essential instructions visible. A tooltip adds information beyond its label. Announce a result in a toast without repeating the heading.

Show material changes by location, original, proposed wording and reason. Flag changes that depend on a product decision. An audit ends with proposals. For an approved rewrite, edit only the requested strings at their source. Identify shared translation keys before changing other screens. Preserve placeholders, ICU plural branches, markup, keyboard shortcuts, programmatic values and domain terms.

Review the diff, run available locale/type checks and inspect truncation in the relevant states. Report layout constraints separately. Never resize controls or change app logic to make the wording fit.
