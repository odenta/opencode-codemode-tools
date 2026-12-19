# OpenCode Code Mode Tools

Choose which tool signatures OpenCode shows the model up front. Keep an occasional tool like `generate_image` searchable, put a frequently used MCP tool in the prompt, or expose one tool as a direct call.

This is a server plugin for **OpenCode v2**, tested with **2.6.4**. It works with built-in tools, MCP tools, and tools registered by other plugins. It has no runtime dependencies, makes no network requests of its own, and changes only the tool IDs you list.

## Install from npm

OpenCode fetches [opencode-codemode-tools](https://www.npmjs.com/package/opencode-codemode-tools) from npm when you save your config. There's no separate build or `npm install` step.

1. Open `~/.config/opencode/opencode.json` (or `opencode.jsonc`) for all projects. For one project, use `opencode.json` in its root.
2. Add the following configuration. **Already have a `plugins` array?** Append just the object containing `package` and `options` to that array. Keep your existing plugins and settings.

```json
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    {
      "package": "opencode-codemode-tools@1.0.0",
      "options": {
        "generate_image": "unpin",
        "generate_video": "unpin",
        "opencode_models": "pin"
      }
    }
  ]
}
```

3. Save the file. Run `opencode debug config` from the project and check that `opencode-codemode-tools` appears. OpenCode downloads missing plugins in the background. If needed, run `/reload` in OpenCode.
4. Start a fresh session and ask: **“Which of `tools.opencode.models`, `tools.generate_image`, and `tools.generate_video` have full signatures in your Code Mode instructions? Don't call them.”** With these settings, you should see the models signature up front. Media tools remain searchable when available.

The config entry handles both installation and setup. You can skip `opencode plugin add`. An empty `options` object changes nothing.

## Choose a mode

In [Code Mode](https://opencode.ai/docs/tools/#execute), the model can run JavaScript through `execute`. It uses `search()` to look up tool signatures it hasn't already been given. A signature describes the arguments and return value.

| Value | What the model gets | When to use it |
| --- | --- | --- |
| `pin` | Full signature in the Code Mode instructions. | The model often looks up the same tool before calling it. |
| `unpin` | Searchable in Code Mode, without the full signature up front. A name or short description can still appear. | A large, rarely used signature takes up space in every request. |
| `direct` | A native tool with its full definition, outside `execute`. | You want a single tool called directly while its siblings stay in Code Mode. |
| `remove` | The plugin removes the tool from the registry, including Code Mode search and direct calls. | A duplicate or unwanted tool distracts the model. |

Both `pin` and `unpin` put a tool **into Code Mode**, even if it was previously direct. To restore the original behavior, delete its rule. To disable the whole plugin, remove its object from `plugins`.

**Access control:** Use [OpenCode permissions](https://opencode.ai/docs/permissions/) for restrictions. Registry changes depend on plugin order and availability. Removing one tool also leaves other ways to perform the same operation, such as the shell. Pinning grants no permissions.

## Find a tool ID

Each key in `options` is an **exact, case-sensitive registry ID**. For a Code Mode path, drop `tools.` and join the namespace and tool name with underscores. For a direct tool, use its registered name.

| Tool path or name | Key in `options` |
| --- | --- |
| `tools.generate_image` | `generate_image` |
| `tools.opencode.models` | `opencode_models` |
| `tools.opencode.session.rename` | `opencode_session_rename` |
| `tools.docs.lookup` | `docs_lookup` |
| `tools["my-server"]["find-page"]` | `my-server_find-page` |
| `grep` | `grep` |

For MCP, use the **server name in your config** and its tool name. OpenCode [normalizes names](https://opencode.ai/docs/mcp-servers/#names): letters, digits, underscores, and hyphens stay; other characters become underscores. For example, server `team-docs` and tool `find.page` become `team-docs_find_page`.

To discover tools, ask OpenCode: **“Use Code Mode `search({namespace: "docs"})` and list the returned paths without calling those tools.”** Substitute your own namespace. Search only sees tools currently available inside Code Mode. For direct tools, ask for their native names.

Wildcards such as `docs_*` have no special meaning. Missing IDs are ignored, so you can share a config between projects with different servers. A misspelling is also ignored. An invalid **mode** fails plugin setup before any rules are applied.

## Example: tune one MCP server

Suppose your `docs` MCP server provides `lookup`, `list_pages`, `export`, and `delete_page`. Replace `options` in the install example with:

```json
{
  "docs_lookup": "pin",
  "docs_list_pages": "unpin",
  "docs_export": "direct",
  "docs_delete_page": "remove"
}
```

The model can call `tools.docs.lookup` immediately inside `execute`, discover `list_pages` with `search()`, and call `docs_export` directly. The server stays connected. Tools you didn't list keep their existing settings.

If you just want **every** tool on one MCP server to be direct, OpenCode already supports `"codemode": false` in that [server's configuration](https://opencode.ai/docs/mcp-servers/#permissions).

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Plugin missing from `opencode plugin list` | With `--standalone` on v2.6.4, the list can be empty even when the plugin works. Try the signature check above. If it fails, check `opencode --version`, the package name, and network access. |
| Rule has no effect | Check the exact ID, spelling of the mode, and `opencode mcp list` for MCP connections. For another plugin's tools, place this plugin after the one that registers them. |
| A pinned tool is missing | Confirm the tool exists for your model, provider, and agent. Permissions and model-specific filtering still apply. |
| Everything appears as direct tools | Check whether the agent denies `execute`. OpenCode exposes permitted tools directly when Code Mode is disabled. |
| I still see an unpinned tool | A name or short description is expected. Check whether the full parameter signature is still present in a fresh session. |

## Updates, GitHub, and local installation

To update or switch sources, change only `package` in the example above. Keep your existing `options`.

| `package` value | Update behavior |
| --- | --- |
| `opencode-codemode-tools@1.0.0` | Stay on this version. Change the version to upgrade or roll back. |
| `opencode-codemode-tools@^1.0.0` | Automatically follow compatible 1.x releases on npm. |
| `github:odenta/opencode-codemode-tools#v1.0.0` | Install the [tagged GitHub release](https://github.com/odenta/opencode-codemode-tools/releases/tag/v1.0.0) directly. |
| `github:odenta/opencode-codemode-tools#main` | Follow the development branch, including unreleased changes. |

See [OpenCode's update rules](https://opencode.ai/docs/plugins/#manage) for more options.

For a local copy, clone the release:

```sh
git clone --branch v1.0.0 https://github.com/odenta/opencode-codemode-tools.git ~/.config/opencode/local/opencode-codemode-tools
```

In the **global** config example, replace the `package` value with `"./local/opencode-codemode-tools"`. OpenCode resolves the directory relative to the config file. For a project config you can also use the absolute path to the cloned directory. Use one installation method at a time.

## Contributing

Use Node.js 24 or later for development. Clone the repository, then run:

```sh
npm ci --ignore-scripts
npm run typecheck
npm test
npm pack --dry-run
```

OpenCode loads `index.ts` directly. The SDK is used for type checking only. When reporting an issue, include the OpenCode version, the tool ID, the mode, and what you expected to see. Redact credentials, private URLs, and unrelated configuration.

## License

[MIT](LICENSE)
