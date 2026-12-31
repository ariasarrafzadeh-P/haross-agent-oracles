#!/usr/bin/env node
// Zero-dependency probe for HAroSS Agent Oracles (MCP tools/list + live x402 v2 402 invoice verification)

const HUB = "https://haross-agent-oracles.prism-forge.workers.dev";

async function main() {
  const mcpResp = await fetch(`${HUB}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
  });
  const mcp = await mcpResp.json();
  const tools = mcp?.result?.tools || [];
  console.log(`MCP Hub OK — ${tools.length} live paid tools discovered:`);
  for (const t of tools) {
    console.log(`  - ${t.name} (${t.annotations?.x402_price_usdc} USDC) -> ${t.annotations?.x402_endpoint}`);
  }

  const probe = await fetch("https://rail-h-funding-squeeze-oracle.prism-forge.workers.dev/v1/funding", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ symbol: "BTC" }),
  });
  console.log(`\nLive x402 Probe HTTP ${probe.status} | network=${probe.headers.get("x-402-network")} | amount_atomic=${probe.headers.get("x-402-amount")} | payTo=${probe.headers.get("x-402-pay-to")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
