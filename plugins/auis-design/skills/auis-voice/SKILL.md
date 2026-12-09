---
name: auis-voice
description: "Derive or audit the product voice, locale, protected vocabulary and canonical example strings in PRODUCT_CONTEXT.md from actual UI evidence. Use for product-wide writing conventions."
---

# Document the product voice

Read the existing product context. Separate placeholders from intentional decisions and preserve authored sections. For an audit, return findings without edits. For a new profile, gather a representative sample from the user's supplied material, localisation files, visible routes and shared components. Prefer real error, empty and success states alongside labels. Exclude private customer data, fixtures and marketing slogans from the example corpus.

Identify the copy language and region, dates, numbers, currency, casing, preferred verbs, recurring domain nouns, tone when something fails and words the product avoids. Distinguish conventions observed repeatedly from one-off phrasing. Keep product vocabulary separate from site language. Where examples conflict, show the evidence and identify the decision needed. If no examples exist, ask for audience, locale, core objects and a sample of the preferred tone. Never invent a canonical quotation.

Propose a concise diff against the relevant sections of `PRODUCT_CONTEXT.md`. Preserve its headings, identity and unrelated notes. Tie each inferred rule to a source, such as a route, translation key or supplied example. Leave unsupported claims open. Show the proposed voice before replacing established guidelines unless the user has approved that exact scope.

Apply the accepted changes to the context document only. Verify quoted strings against their sources and check that another writer could use the guidance to choose between two candidate button labels. Report the supported rules, open questions and any sections intentionally left untouched.
