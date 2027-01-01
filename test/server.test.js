import test from "node:test";
import assert from "node:assert/strict";
import { handleMessage, listTools, ORACLES } from "../src/index.js";

test("initialize returns serverInfo", async () => {
  const r = await handleMessage({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} });
  assert.equal(r.result.serverInfo.name, "haross-agent-oracles");
});
test("tools/list has catalog + 8 oracles", () => {
  const tools = listTools();
  assert.equal(tools.length, 9);
  assert.equal(ORACLES.length, 8);
  for (const o of ORACLES) assert.match(o.endpoint, /^https:\/\//);
});
test("oracle_catalog is free and local", async () => {
  const r = await handleMessage({ jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "oracle_catalog", arguments: {} } });
  assert.match(r.result.content[0].text, /mcp_security_preflight/);
});
test("unpaid paid-tool call returns 402 challenge (mock fetch)", async () => {
  const mock = async () => ({ status: 402, ok: false, text: async () => JSON.stringify({ x402Version: 2 }) });
  const r = await handleMessage({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "perp_funding_squeeze", arguments: { symbol: "BTC" } } }, mock);
  assert.match(r.result.content[0].text, /payment_required/);
});
test("unknown tool errors", async () => {
  const r = await handleMessage({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "nope", arguments: {} } });
  assert.equal(r.result.isError, true);
});
