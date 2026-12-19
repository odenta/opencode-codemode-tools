import assert from "node:assert/strict"
import test from "node:test"
import plugin from "../index.ts"

// OpenCode replays the registered transform when the available tools change.
async function register(options) {
  let replay
  await plugin.setup({ options, tool: { transform(fn) { replay = fn } } })
  return (tools) => {
    replay({
      update(id, edit) {
        if (Object.hasOwn(tools, id)) edit(tools[id])
      },
      remove(id) { delete tools[id] },
    })
    return tools
  }
}

test("pin preserves the namespace, permission, and Code Mode overrides", async () => {
  const codemode = Object.freeze({ idempotent: true, input: { type: "object" }, pinned: false })
  const options = Object.freeze({ namespace: "docs", permission: "read", codemode })
  const apply = await register({ docs_lookup: "pin" })
  const tools = apply({ docs_lookup: { options } })
  assert.deepEqual(tools.docs_lookup.options, { ...options, codemode: { ...codemode, pinned: true } })
})

test("unpin keeps tools in Code Mode, including previously direct tools", async () => {
  const apply = await register({ a: "unpin", b: "unpin", c: "unpin" })
  const tools = apply({ a: {}, b: { options: { codemode: false } }, c: { options: { codemode: { pinned: true } } } })
  for (const tool of Object.values(tools)) assert.deepEqual(tool.options.codemode, { pinned: false })
})

test("direct and remove affect only exact IDs", async () => {
  const apply = await register({ docs_read: "direct", docs_delete: "remove", "docs_*": "remove" })
  const tools = apply({ docs_read: { options: { namespace: "docs", codemode: true } }, docs_delete: {}, docs_list: {} })
  assert.deepEqual(tools, { docs_read: { options: { namespace: "docs", codemode: false } }, docs_list: {} })
})

test("a later MCP refresh picks up previously missing IDs", async () => {
  const apply = await register({ docs_lookup: "pin" })
  assert.deepEqual(apply({}), {})
  const tools = apply({ docs_lookup: { options: { codemode: true } } })
  assert.equal(tools.docs_lookup.options.codemode.pinned, true)
})

test("empty options leave the registry unchanged", async () => {
  const apply = await register({})
  assert.deepEqual(apply({ read: {} }), { read: {} })
})

test("invalid options fail before any edits", async () => {
  let registered = false
  await assert.rejects(plugin.setup({
    options: { read: "remove", docs_lookup: "pinned" },
    tool: { transform() { registered = true } },
  }), /docs_lookup/)
  assert.equal(registered, false)
})
