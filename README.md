# HAroSS Agent Oracles — Open-Source MCP Server (stdio) + 8 Live x402 v2 Oracles

This repository contains a real, runnable, zero-dependency **Model Context
Protocol server** (`src/index.js`, Node >= 18) implementing JSON-RPC 2.0 over
stdio: `initialize`, `ping`, `tools/list`, `tools/call`. It exposes 8 live
x402 v2 paid oracle tools (Base mainnet USDC) plus a free local
`oracle_catalog` tool. No API keys, no wallet custody: an unpaid call returns
the oracle's live HTTP 402 challenge; call again with `_payment_signature`
(base64 PAYMENT-SIGNATURE header signed by your own wallet) to execute.

## Install & run (local stdio server)

```bash
git clone https://github.com/ariasarrafzadeh-P/haross-agent-oracles.git
cd haross-agent-oracles
npm test        # 5 tests, zero dependencies to install
npm start       # stdio MCP server on stdin/stdout
```

MCP client config (Claude Code / Cursor / Windsurf):

```json
{
  "mcpServers": {
    "haross-agent-oracles": {
      "command": "node",
      "args": ["/absolute/path/to/haross-agent-oracles/src/index.js"]
    }
  }
}
```

Docker:

```bash
docker build -t haross-agent-oracles .
docker run -i --rm haross-agent-oracles
```

A hosted Streamable HTTP endpoint with the same 8 tools is also live at
`https://haross-agent-oracles.prism-forge.workers.dev/mcp`.

---

Zero API keys. Zero subscriptions. Pay-per-call autonomous agent oracles on **Base Mainnet USDC (`eip155:8453`)** via `x402 v2`, registered on **`x402scan.com`** and exposed through a single **Streamable HTTP MCP Server**.

- **Live Scout Terminal & Interactive 402 Probe:** https://haross-agent-oracles.prism-forge.workers.dev
- **Streamable HTTP MCP Endpoint:** `https://haross-agent-oracles.prism-forge.workers.dev/mcp`
- **Live Free Telemetry Preview (60s edge cache):** `https://haross-agent-oracles.prism-forge.workers.dev/api/live-preview`
- **Machine Discovery:** [`/llms.txt`](https://haross-agent-oracles.prism-forge.workers.dev/llms.txt) · [`/.well-known/agents.json`](https://haross-agent-oracles.prism-forge.workers.dev/.well-known/agents.json) · [`/.well-known/x402`](https://haross-agent-oracles.prism-forge.workers.dev/.well-known/x402)
- **Settlement:** Base Mainnet USDC (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`) → `0x802c46E63273893B86219010B97184f176412371`

---

## 1-Click MCP Setup (Claude, Cursor, Windsurf, OpenClaw, Antigravity)

```json
{
  "mcpServers": {
    "haross-agent-oracles": {
      "url": "https://haross-agent-oracles.prism-forge.workers.dev/mcp"
    }
  }
}
```

---

## All 8 Live Registered `x402 v2` Oracles

| # | Oracle | MCP Tool | Price (Base USDC) | Live Endpoint | `x402scan.com` Resource ID |
|---|---|---|---|---|---|
| 1 | **MCP Security Preflight** | `mcp_security_preflight` | `$0.01` | `POST https://rail-c-x402-preflight.prism-forge.workers.dev/v1/preflight` | `95183cb8-e453-489a-85dc-00ca8dc9edf7` |
| 2 | **EVM Calldata & Approval Guard** | `evm_calldata_guard` | `$0.01` | `POST https://rail-d-evm-calldata-guard.prism-forge.workers.dev/v1/guard` | `14f5ab09-a962-4c6b-a83e-4c1e01694994` |
| 3 | **Live Ethereum Uniswap V3 QuoterV2** | `uniswap_v3_quote` | `$0.01` | `POST https://rail-e-defi-quote-oracle.prism-forge.workers.dev/v1/quote` | `a22d3439-858e-4a40-aa46-b4e557519903` |
| 4 | **Live SEC EDGAR Form 4 Insiders** | `sec_form4_insiders` | `$0.01` | `POST https://rail-f-sec-form4-oracle.prism-forge.workers.dev/v1/insiders` | `a4787d7f-edf7-44fd-af21-29fdc41c85cc` |
| 5 | **Token Due-Diligence + Gemini 3.5 Search** | `token_due_diligence` | `$0.05` | `POST https://rail-g-ai-due-diligence.prism-forge.workers.dev/v1/diligence` | `2e44c401-bd0a-40d9-bcae-5beb418fc304` |
| 6 | **Live OKX Perpetual Funding & Squeeze Risk** | `perp_funding_squeeze` | `$0.01` | `POST https://rail-h-funding-squeeze-oracle.prism-forge.workers.dev/v1/funding` | `45a85d55-3fd1-43bf-9011-6725c3544816` |
| 7 | **Edge URL-to-Markdown & JSON-LD Extractor** | `url_markdown_extract` | `$0.02` | `POST https://rail-i-url-markdown-extractor.prism-forge.workers.dev/v1/extract` | `7e824f19-e24b-4d0f-865d-8caaa7f58d3b` |
| 8 | **Gemini 3.5 Search Research & Fact-Check** | `ai_grounded_research` | `$0.05` | `POST https://rail-j-ai-search-analyst.prism-forge.workers.dev/v1/research` | `d298e602-e2f1-4035-8361-95fd3c86f367` |

---

## Quick Test (Inspect Live `HTTP 402` Invoice & MCP Tools)

```bash
# List all 8 MCP tools live
curl -sS -X POST https://haross-agent-oracles.prism-forge.workers.dev/mcp \
  -H "content-type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'

# Probe live x402 v2 invoice on Rail H (Perp Funding & Squeeze Risk)
curl -i -X POST https://rail-h-funding-squeeze-oracle.prism-forge.workers.dev/v1/funding \
  -H "content-type: application/json" \
  -d '{"symbol":"BTC"}'
```

Or run the zero-dependency probe script:

```bash
node examples/probe_x402.mjs
```

## License

MIT
