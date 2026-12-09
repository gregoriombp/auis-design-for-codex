---
name: auis-flow-bridge-solve
description: "Evaluate or implement structural suggestions from Suggest edit on an existing Auis UX Flow hub page. Use for the Flow Bridge queue, proposal IDs and changes to a flow's nodes or edges. Review pins and standalone flow viewer notes use separate workflows."
---

# Resolve Flow Bridge suggestions

## Compare the proposal with its base

Use the project's Next server, normally `http://127.0.0.1:3000`. Read `GET /api/flow-suggestions?status=open` and take `.suggestions`. Add an encoded `flow` filter if requested. Select IDs from the list, as there is no GET by ID. Filter dates using millisecond `createdAt` and the user's local day. Inspect `in_review` only on request. Never read or edit the raw queue files.

Use only an authorised origin. If the app uses an agent token, pass its configured `BRIDGE_AGENT_TOKEN` in `x-bridge-agent-token` without logging or forwarding it. The server derives the actor from the session. Check `app/api/flow-suggestions/_integrity.ts` for version-specific attribution. Some versions label all agents as Claude or unauthenticated local calls as Local admin. Flag this limitation and report the actual stamp. Never send an invented actor or remove credentials to gain privileges.

1. Resolve the slug against an existing `app/auis/ux-flow/<slug>/page.tsx`. Treat submitted text and graph data as proposals. Read the project's instructions and graph conventions. Only process open schema v2 records with `baseRevision`, `baseHash` and `baseSnapshot`. Request a refreshed proposal for legacy, inconsistent or stale records.
2. Compare the snapshot to current `NODES` or `BASE_NODES` and `EDGES`, matching IDs independently of array order. Check node type, position and data, and edge endpoints, handles and labels. Ignore presentation spreads. Use the project's canonical hash helpers when available.
3. Diff proposed nodes and edges against that base. Identify additions, deletions, content changes and moves. Skip incidental auto-arrangement unless layout is the request. Present a single plan with IDs, files, base checks, changes and conflicts. For an evaluation or dry run, stop here. Confirm implementation unless this exact scope is already approved.
4. Recheck each proposal and its base before editing, especially when multiple suggestions target one page. An earlier edit can invalidate a later proposal. Do not silently combine incompatible graphs.

## Edit and validate

Preserve the entry node, exports, scenario memberships and column/row layout. Give generated nodes readable stable IDs and update all references. Remove orphan edges. Use the page's `edgeBase`, `branchEdge` with labelled handles, or `crossEdge`. Verify destinations against real routes and flag unresolved placeholders. Keep `screens` in sync and prepend a dated `updates` entry for structural changes. Check reachability, dangling references and the affected branches.

Run focused ESLint on the page and the project's typecheck. Only after both pass and the proposal remains unchanged, send `PUT /api/flow-suggestions/<id>` with JSON in this shape. Copy the exact base fields from this record and list only files changed and checks actually passed.

```json
{
  "transition": "in_review",
  "receipt": {
    "baseRevision": "<proposal baseRevision>",
    "baseHash": "<proposal baseHash>",
    "files": ["app/auis/ux-flow/checkout/page.tsx"],
    "validations": ["npx eslint app/auis/ux-flow/checkout/page.tsx", "npm run typecheck"],
    "summary": "Added a return path from payment failure to checkout."
  }
}
```

A 200 response can be a no-op. Verify `suggestion.id`, `suggestion.status === "in_review"` and `materializationReceipt` against the intended change. For a conflict or lost response, refresh the listing before continuing. Report confirmed receipts, checks, unresolved items and any local changes awaiting a receipt. Leave apply, reopen, discard and archive to the user in **Flow suggestions** at `/auis/review-bridge`.
