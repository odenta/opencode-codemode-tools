# Working on OpenCode Code Mode Tools

- Read `README.md` before changing modes, configuration, or installation. Keep the plugin ID `code-mode-tools` stable: users can reference it in OpenCode's plugin controls.
- OpenCode loads `index.ts` directly from a local directory or Git package. Keep SDK imports type-only. Preserve the zero-build install and check the published entry point with `npm pack --dry-run`.
- Validate every rule before registering the transform. OpenCode replays it on MCP refresh. Keep the callback synchronous, tolerate missing IDs, and apply rules to the current registry on every replay.
- Replace `tool.options` and nested `codemode` objects immutably. Preserve namespace, permission, schema overrides, and idempotence. Test direct tools and missing options as well as existing Code Mode tools.
- For behavior changes, add a regression test in `test/plugin.test.mjs` and update the README examples. Run `npm ci --ignore-scripts`, `npm run typecheck`, and `npm test` with Node 24+.
- For loading or packaging changes, use a temporary project with isolated HOME and XDG directories and `opencode --standalone`. Confirm the plugin loads and verify the model-visible catalog with a local test provider. Keep personal configs, credentials, and captured prompts out of commits.
- For a requested release, align `package.json`, the lockfile, and README tag examples. Check the package file list, then test the tagged GitHub specifier in a clean configuration before announcing the release.
