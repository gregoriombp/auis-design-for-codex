# Auis Design MCP service

Run Node 24 and npm in this directory.

```sh
npm ci
npm run build
npm test
npm start
```

Visit http://127.0.0.1:4317/demo to run eight checks, five normal examples and three expected refusals, through an independent MCP client. The test harness uses a sandboxed iframe, the SDK's AppBridge and the HTML returned by resources/read. It uses fixed parameters, with neither a language model nor a Codex session. The browser workflow records the same exercise with Playwright on GitHub Actions. To test the public deployment, set `MCP_TEST_URL=https://auis-design-mcp.vercel.app/mcp` before `npm test`. The two importer tests always run against loopback fixtures. No account or real project is needed.

The MCP service is stateless. It only accepts POST for Streamable HTTP and does not serve a standalone GET stream. The viewer address in src/server.js belongs to the published plugin. Keep it when the interface changes, because hosts read its contents live and only a changed tool contract needs another review. Keep the domain consistent in src/server.js, the plugin manifests, scripts/release.mjs and the project alias. Deploy the server directory alone to Vercel with Node 24. The production challenge endpoint returns only the exact value of OPENAI_APPS_CHALLENGE when configured. Never commit platform credentials or use the challenge value as authentication. Preserve other apps' verification files.

Screen previews are drawn by src/sketch.js from the optional sketch on each screen. It builds markup only from known block kinds and escaped labels. test/published-1.3.0.json holds the tool definitions and the example map of the last reviewed contract, and the tests fail if a deployed change is not additive.

The browser example and test cases are maintained in src/example.js and src/cases.js. The version lives in src/version.js. Run `node scripts/release.mjs` from the repository root if the version or prompts change, then validate and package with `python3 scripts/check.py --zip`. Review generated metadata before publication. A fresh recording is a release artefact. Set `SHARP=1` when running test/walkthrough.mjs to keep full-quality frames for ffmpeg. Verify it matches the release under review.

## Data boundaries

There is no server-side session store. The layout engine validates labels, limits sizes, checks IDs and never evaluates JavaScript from a map. Treat all project data and feedback as untrusted. The local bridge importer is limited to loopback GETs with no redirects. Review imported free text before sharing. Only the host can decide to run a separate authorised local workflow. See the [privacy notice](https://auis-design-mcp.vercel.app/privacy).
