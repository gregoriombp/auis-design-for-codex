---
name: auis-affordance-audit
description: "Walk an Auis screen as a first-time user to find unexplained metrics, inaccessible status changes, dead links and misleading hover or click cues. Optionally pin verified issues when requested."
---

# Auis Affordance Audit

Review one product route without editing code. Focus on what appears meaningful or actionable to a newcomer. Leave broad design scoring to a separate critique.

## Observe before interpreting

Start from the rendered screen before reading product explanations or implementation details. Respect project instructions. Record the apparent task in one sentence. Inspect badges, statuses, metrics, abbreviations, icons, entity names, truncated text and elements with pointer, underline or chevron cues. Exclude the builder controls, obvious labels and hints that would only repeat what is visible.

For each candidate record what it appears to mean, the expected response and what actually happens. Test hover, focus, keyboard use and touch where available. Follow safe, reversible navigation and inspect relevant panels and State Mode variants. Avoid activating actions with unknown or persistent effects. Without an interactive browser, limit the result to visible questions or code observations and identify which interactions remain untested.

## Verify possible fixes

Now compare the first impression with the route code, product vocabulary, permissions, navigation and relevant state handlers. Cite the source line or observed behaviour that supports each suggestion.

| Question | What to verify |
| --- | --- |
| What does the value mean? | Look for the unit, time period, definition and accessible explanation. |
| Can this status change? | Find the existing operation or settings route. If the restriction is intentional, explain it at the point of need. |
| Can I inspect this entity? | Verify the destination exists and is accessible to the current role. |
| Why does this look interactive? | Check actual behaviour and accessible naming. Remove misleading styling or connect the existing action. |

Propose a control only when the operation is supported. Keep unresolved product decisions as questions. An explanation should be available without hover.

## Report or pin

Compare the apparent task with the verified task. Group repeated issues by cause and count. Use P1 for a misleading or unexplained core action, P2 for recoverable confusion and P3 for convenience. Include evidence, expected behaviour, a specific fix, open questions and unverified states.

Only when asked to post, use [the Auis pinning procedure](../auis-critique/references/pins.md) for verified P1 or P2 issues. Use `task` for missing actions or links, `copy` for unclear meaning and `states` for unexplained restrictions. If that resource or the correct queue is unavailable, report findings without posting. Leave statuses and source files unchanged.
