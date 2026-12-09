---
name: auis-motion
description: "Add or repair motion in an Auis screen or component when an interaction, state change, step or overlay needs clearer feedback, continuity or reduced motion."
---

# Auis Motion

Identify the control, event and result the person should be able to connect. For a review request, describe the change. For implementation, keep edits on the named surface. Check project instructions, the component map, the current implementation and the motion rules in `app/globals.css`.

## Find the cause

Reproduce the transition in both directions, including relevant variants in `lib/auis-states/registry.ts`. Establish which change needs explanation and how often people see it. A recurring task should respond immediately. Onboarding or a significant completion may justify a longer focal sequence.

Check existing behaviour first.

- Interactive elements usually inherit paint transitions from the global base layer. Avoid redundant hover utilities and global transform or opacity rules.
- For abrupt exits, inspect mounting. Keep the supported overlay mounted through its close state. Use the local `AuModal`, `AuSheet`, `AuDropdownMenu`, `AuMentionMenu`, `AuToast` or approved popover and its Radix `data-state` lifecycle. A parent conditional can remove the subtree before exit plays. For wizard steps check `AuModal.stepKey`.
- Distinguish indeterminate work (`AuSpinner`) from measured progress (`AuProgress`). Preserve focus, status text and live announcements.

## Implement and test

Use the project's duration and easing pairs. Typical Auis defaults are `duration-au-fast` for feedback, `duration-au-base` for a routine change, `duration-au-slow` for layout or a step, and `ease-au-out`. In CSS use the matching `--dur-*` and `--ease-*` variables. Inspect actual values before applying. Report a missing token separately.

Transition named properties. Prefer opacity and transforms for movement, keep expensive filters local and avoid added dependencies where CSS, `tw-animate-css` or an installed library can express the interaction. Keep content visible if the animation never runs. Provide a `prefers-reduced-motion: reduce` or `motion-reduce:` alternative that removes spatial movement and preserves feedback. Pause decorative loops when hidden.

Exercise opening, closing, rapid reversal and keyboard navigation with both normal and reduced motion, including mobile if supported. Check that focus and actions never wait for animation. Run available type checks, related tests and `npm run ds:check -- <changed files>`. Report the transition, its reduced alternative, and what was actually verified.
