import type { Plugin } from "@opencode/plugin/promise/plugin"

// Keys are exact registry IDs, e.g. browse_snapshot or opencode_worktree_list.
export default {
  id: "code-mode-tools",
  async setup(ctx) {
    const rules = Object.entries(ctx.options)
    for (const [id, mode] of rules) {
      if (mode !== "pin" && mode !== "unpin" && mode !== "direct" && mode !== "remove") {
        throw new Error(`code-mode-tools: expected pin, unpin, direct or remove for ${id}`)
      }
    }

    await ctx.tool.transform((editor) => {
      for (const [id, mode] of rules) {
        if (mode === "remove") {
          editor.remove(id)
          continue
        }
        editor.update(id, (tool) => {
          const current = tool.options?.codemode
          // Preserve the namespace, permission action, and any Code Mode schema overrides.
          tool.options = {
            ...tool.options,
            codemode: mode === "direct"
              ? false
              : { ...(typeof current === "object" ? current : {}), pinned: mode === "pin" },
          }
        })
      }
    })
  },
} satisfies Plugin
