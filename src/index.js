#!/usr/bin/env node
/**
 * haross-agent-oracles — open-source stdio MCP server.
 *
 * Implements the Model Context Protocol over stdio (JSON-RPC 2.0,
 * newline-delimited) with zero dependencies. Exposes 8 live x402 v2
 * paid oracle tools (Base mainnet USDC) plus a free local catalog tool.
 *
 * Payment model (no keys, no custody):
 *  - This server never holds a wallet, private key, or API key.
 *  - Calling a paid tool without `_payment_signature` forwards the
 *    request to the oracle endpoint and returns its live HTTP 402
 *    x402 v2 challenge, so the calling agent's own wallet can sign
 *    an EIP-3009 authorization for the exact price/endpoint.
 *  - Calling again with `_payment_signature` (base64 PAYMENT-SIGNATURE
 *    header value) forwards it; the oracle verifies and settles via
 *    its facilitator before answering.
 */
import readline from "node:readline";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
export const ORACLES = JSON.parse(readFileSync(join(here, "tools.json"), "utf8"));
export const PAY_TO = "0x802c46E63273893B86219010B97184f176412371";
export const NETWORK = "eip155:8453"; // Base mainnet
export const SERVER_INFO = { name: "haross-agent-oracles", version: "2.1.0" };

const catalogTool = {
  name: "oracle_catalog",
  description:
    "Free local catalog of the 8 x402 v2 oracle tools: names, prices (Base USDC), endpoints and payment instructions. No network call, no payment.",
  inputSchema: { type: "object", properties: {}, additionalProperties: false },
};

export function listTools() {
  return [
    catalogTool,
    ...ORACLES.map((o) => ({
      name: o.name,
      description: o.description,
      inputSchema: o.inputSchema,
      annotations: {
        x402_endpoint: o.endpoint,
        x402_price_usdc: o.priceUsdc,
        x402_network: NETWORK,
        x402_pay_to: PAY_TO,
      },
    })),
  ];
}

function textResult(obj, isError = false) {
  return {
    content: [{ type: "text", text: typeof obj === "string" ? obj : JSON.stringify(obj, null, 2) }],
    isError,
  };
}

export async function callTool(name, args = {}, fetchImpl = fetch) {
  if (name === "oracle_catalog") {
    return textResult({
      server: SERVER_INFO,
      payment: { protocol: "x402 v2", network: NETWORK, asset: "USDC", payTo: PAY_TO },
      how_to_pay:
        "Call a paid tool without _payment_signature to receive its live 402 challenge; sign with your own wallet; call again with _payment_signature set to the base64 PAYMENT-SIGNATURE header value.",
      tools: ORACLES.map((o) => ({ name: o.name, priceUsdc: o.priceUsdc, endpoint: o.endpoint })),
    });
  }
  const oracle = ORACLES.find((o) => o.name === name);
  if (!oracle) return textResult({ error: `unknown tool: ${name}` }, true);

  const { _payment_signature, ...body } = args ?? {};
  const headers = { "content-type": "application/json", "user-agent": "haross-agent-oracles-mcp/2.1.0" };
  if (_payment_signature) headers["PAYMENT-SIGNATURE"] = _payment_signature;

  let res;
  try {
    res = await fetchImpl(oracle.endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    });
  } catch (err) {
    return textResult({ error: "oracle unreachable", endpoint: oracle.endpoint, detail: String(err?.message ?? err) }, true);
  }
  const raw = await res.text();
  let parsed;
  try { parsed = JSON.parse(raw); } catch { parsed = raw; }

  if (res.status === 402) {
    return textResult({
      status: "payment_required",
      tool: oracle.name,
      priceUsdc: oracle.priceUsdc,
      network: NETWORK,
      payTo: PAY_TO,
      endpoint: oracle.endpoint,
      challenge: parsed,
      next: "Sign the x402 v2 authorization with your own wallet and call this tool again with _payment_signature set to the base64 PAYMENT-SIGNATURE header value.",
    });
  }
  return textResult({ status: res.status, tool: oracle.name, result: parsed }, !res.ok);
}

export async function handleMessage(msg, fetchImpl = fetch) {
  const { id, method, params } = msg ?? {};
  const reply = (result) => (id === undefined ? null : { jsonrpc: "2.0", id, result });
  const fail = (code, message) => (id === undefined ? null : { jsonrpc: "2.0", id, error: { code, message } });
  switch (method) {
    case "initialize":
      return reply({
        protocolVersion: params?.protocolVersion ?? "2025-03-26",
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      });
    case "notifications/initialized":
    case "notifications/cancelled":
      return null;
    case "ping":
      return reply({});
    case "tools/list":
      return reply({ tools: listTools() });
    case "tools/call":
      return reply(await callTool(params?.name, params?.arguments ?? {}, fetchImpl));
    default:
      return fail(-32601, `method not found: ${method}`);
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const rl = readline.createInterface({ input: process.stdin });
  rl.on("line", async (line) => {
    if (!line.trim()) return;
    let msg;
    try { msg = JSON.parse(line); } catch { return; }
    const out = await handleMessage(msg);
    if (out) process.stdout.write(JSON.stringify(out) + "\n");
  });
}
