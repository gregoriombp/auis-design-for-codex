# File an authorised Review Mode pin

Use only for a request to post findings to the specified Auis project. A review alone stays in chat. Pin verified P0 to P2 findings on rendered product elements, grouping repeated causes and combining findings on one element. Limit the batch to ten per route. Keep speculative items, polish and unverified states in the report.

## Confirm destination and anchors

Verify that the local development origin serves this checkout and route. Identify the destination to the user before posting. Use the project's same-origin Review Bridge. Check `GET /api/review-bridge/health` for `ok: true`, `mode: "serverless"` and `schemaVersion: 3` before using the v3 protocol. Prefer the supported local client. Never edit the data files, post as a human, copy credentials or send data to an unrelated origin.

Review active comments in `open`, `in_review` and `backlog` for duplicates. Skip a matching title on the route or an existing active Codex pin on the same selector and variant. Use one concise title, the observed problem, impact, proposed fix and evidence. Omit mentions and personal data.

For local v3 integration tests, use [the bundled probe](../scripts/critique-probe.js) on a non-sensitive test screen with an authorised browser that supports page scripts. Evaluate its function again after navigation. With the exact variant open, obtain `window.__auisCritique.capture("main h1")` for the actual selector or use a returned finding's capture. Reject missing or ambiguous targets. For overlays, call `window.__auisCritique.ref(triggerSelector)` before each safe opening action, then capture the final element. Keep up to six steps in outermost-first order and retain the state query. Do not submit sensitive text, secret parameters or private identifiers in a capture.

## Create and verify

Check the current project's comment type and client before using the API. Preview the batch including element, state and text. If the project's reviewed `post-pins.py` is available, inspect its usage and destination. Set `BRIDGE_AGENT_ID=codex` and `BRIDGE_BASE` to the verified local origin without the API suffix for both preview and application. This prevents an inherited shell setting from attributing a pin to the wrong agent. Run its `--dry-run` first and review the exact results. Otherwise the v3 creation contract is as follows.

- Send a single `PUT /api/review-bridge/comments/<id>` for each new ID (`cmt-` plus a UUID), with header `x-bridge-agent-id: codex` and a JSON body.
- Use the capture's `url`, `viewportWidth`, `viewportHeight`, `scrollY`, `documentHeight`, `anchor` and `context`. Include `revealPath` when required. Add the same `id`, `schemaVersion: 3`, `authorKind: "agent"`, `authorId: "codex"`, `authorName: "Codex"`, `authorColorToken: ""`, millisecond creation and update times (`createdAt`, `updatedAt`), `status: "open"`, `origin: "page"` and `text`. Creation carries no transition actor.
- Verify the returned ID in the inbox and check placement in Review Mode. If the result is uncertain, read back by ID before considering another write. Stop on identity, schema or destination mismatches. Report created IDs, skipped items and unresolved failures. Never change existing statuses or delete pins.
