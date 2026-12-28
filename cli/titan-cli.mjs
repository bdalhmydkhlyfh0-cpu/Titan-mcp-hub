#!/usr/bin/env node
/**
 * TITAN MCP Hub — Zero-Dependency Node.js Client CLI (v0.1.0-alpha)
 * Copyright (c) 2026 Khalifa. All Rights Reserved.
 *
 * Works out of the box on Node.js 18+ with ZERO npm packages required.
 * Immune to Windows PowerShell JSON quote stripping via --args-b64 and --stdin.
 */

import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import { URL } from "node:url";

const SCHEME = process.env.TITAN_HUB_SCHEME || "http";
const HOST = process.env.TITAN_HUB_HOST || "127.0.0.1";
const PORT = process.env.TITAN_HUB_PORT || "3008";
const DEFAULT_BASE_URL = process.env.TITAN_HUB_URL || `${SCHEME}://${HOST}:${PORT}`;
const DEFAULT_TOKEN = process.env.TITAN_HUB_TOKEN || "";
const TIMEOUT_MS = Number(process.env.TITAN_HUB_TIMEOUT_MS || 20000);
const RETRY_DELAYS_MS = [300, 800, 1500];

function usage() {
  console.log(`TITAN MCP Hub CLI v0.1.0-alpha (Zero-Dependency Node.js)

Usage:
  node cli/titan-cli.mjs doctor
  node cli/titan-cli.mjs domains
  node cli/titan-cli.mjs servers
  node cli/titan-cli.mjs search "<query>"
  node cli/titan-cli.mjs call <tool_name> [--args '<json>' | --args-b64 <base64> | --args-file <path> | --stdin] [--wait] [--profile smart]

Environment Variables:
  TITAN_HUB_HOST   Gateway host (default: 127.0.0.1)
  TITAN_HUB_PORT   Gateway port (default: 3008)
  TITAN_HUB_TOKEN  Bearer token from your local TITAN Hub installation
`);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function httpRequest(urlStr, { method = "GET", headers = {}, body = null, timeoutMs = TIMEOUT_MS } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const lib = u.protocol === "https:" ? https : http;
    const req = lib.request(
      {
        hostname: u.hostname,
        port: u.port || (u.protocol === "https:" ? 443 : 80),
        path: u.pathname + u.search,
        method,
        headers,
        rejectUnauthorized: false,
        timeout: timeoutMs,
      },
      (res) => {
        const chunks = [];
        res.on("data", (c) => chunks.push(c));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          resolve({ status: res.statusCode || 0, headers: res.headers, text });
        });
      }
    );
    req.on("timeout", () => req.destroy(new Error(`Request timed out after ${timeoutMs}ms`)));
    req.on("error", reject);
    if (body) req.write(body);
    req.end();
  });
}

async function rpcCall(method, params = {}, profile = "smart") {
  const payload = JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params });
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    Connection: "keep-alive",
    "Content-Length": Buffer.byteLength(payload),
  };
  if (DEFAULT_TOKEN) headers.Authorization = `Bearer ${DEFAULT_TOKEN}`;

  const endpoint = `${DEFAULT_BASE_URL.replace(/\/$/, "")}/mcp?profile=${encodeURIComponent(profile)}`;
  let lastErr = null;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      const res = await httpRequest(endpoint, { method: "POST", headers, body: payload });
      if (res.status === 502 || res.status === 503) {
        throw new Error(`Transient HTTP ${res.status}`);
      }
      if (res.status < 200 || res.status >= 300) {
        throw new Error(`HTTP ${res.status}: ${res.text.slice(0, 400)}`);
      }
      const trimmed = res.text.trim();
      if (trimmed.startsWith("data:")) {
        const lines = trimmed
          .split(/\r?\n/)
          .filter((l) => l.startsWith("data:"))
          .map((l) => l.slice(5).trim())
          .filter(Boolean);
        return JSON.parse(lines[lines.length - 1]);
      }
      return JSON.parse(trimmed);
    } catch (err) {
      lastErr = err;
      const retryable = /Transient HTTP|ECONNRESET|ECONNREFUSED|timed out/i.test(String(err?.message || ""));
      if (!retryable || attempt === RETRY_DELAYS_MS.length) break;
      await sleep(RETRY_DELAYS_MS[attempt]);
    }
  }
  throw lastErr;
}

async function readStdinUtf8() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8").replace(/^\uFEFF/, "").trim();
}

async function parseFlags(argv) {
  let raw = "{}";
  let wait = false;
  let profile = "smart";
  let waitTimeoutSec = 180;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--args" && argv[i + 1]) {
      raw = argv[++i];
    } else if (a === "--args-b64" && argv[i + 1]) {
      raw = Buffer.from(argv[++i], "base64").toString("utf8");
    } else if (a === "--args-file" && argv[i + 1]) {
      raw = fs.readFileSync(argv[++i], "utf8").replace(/^\uFEFF/, "");
    } else if (a === "--stdin") {
      raw = await readStdinUtf8();
    } else if (a === "--wait") {
      wait = true;
    } else if (a === "--wait-timeout" && argv[i + 1]) {
      waitTimeoutSec = Number(argv[++i]) || 180;
    } else if (a === "--profile" && argv[i + 1]) {
      profile = argv[++i];
    }
  }
  return { toolArgs: raw ? JSON.parse(raw) : {}, wait, waitTimeoutSec, profile };
}

function extractJobId(result) {
  try {
    const txt = result?.content?.[0]?.text;
    const obj = typeof txt === "string" ? JSON.parse(txt) : result;
    if (obj && (obj.status === "working" || obj.status === "RUNNING") && (obj.job_id || obj.taskId)) {
      return obj.job_id || obj.taskId;
    }
  } catch {
    return null;
  }
  return null;
}

async function waitForJob(jobId, timeoutSec) {
  const deadline = Date.now() + timeoutSec * 1000;
  while (Date.now() < deadline) {
    const res = await rpcCall("tools/call", {
      name: "async-jobs.job_wait",
      arguments: { job_id: jobId, timeout_s: 6 },
    });
    const txt = res?.result?.content?.[0]?.text;
    try {
      const obj = typeof txt === "string" ? JSON.parse(txt) : res?.result;
      const st = String(obj?.status || "").toUpperCase();
      if (["COMPLETED", "FAILED", "CANCELLED", "DONE", "ERROR"].includes(st)) {
        return obj;
      }
    } catch {
      return res?.result ?? res;
    }
  }
  return { ok: false, status: "TIMEOUT", job_id: jobId };
}

async function cmdDoctor() {
  const t0 = Date.now();
  const out = {
    cli: "titan-cli.mjs",
    version: "0.1.0-alpha",
    node: process.version,
    gateway_host: `${HOST}:${PORT}`,
    token_configured: Boolean(DEFAULT_TOKEN),
    gateway_reachable: false,
    smart_tools_count: null,
    elapsed_ms: 0,
  };
  try {
    const res = await rpcCall("tools/list", {}, "smart");
    const tools = res?.result?.tools || [];
    out.gateway_reachable = true;
    out.smart_tools_count = tools.length;
  } catch (err) {
    out.error = err.message;
  }
  out.elapsed_ms = Date.now() - t0;
  console.log(JSON.stringify(out, null, 2));
  process.exit(out.gateway_reachable ? 0 : 1);
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];
  if (!cmd || cmd === "-h" || cmd === "--help") {
    usage();
    process.exit(0);
  }
  try {
    if (cmd === "doctor") {
      await cmdDoctor();
      return;
    }
    if (cmd === "domains") {
      const res = await rpcCall("tools/call", { name: "hub_list_domains", arguments: {} });
      console.log(JSON.stringify(res.result ?? res, null, 2));
      return;
    }
    if (cmd === "servers") {
      const res = await rpcCall("tools/call", { name: "hub_server_status", arguments: {} });
      console.log(JSON.stringify(res.result ?? res, null, 2));
      return;
    }
    if (cmd === "search") {
      const query = args[1] || "";
      const res = await rpcCall("tools/call", { name: "hub_search_tools", arguments: { query } });
      console.log(JSON.stringify(res.result ?? res, null, 2));
      return;
    }
    if (cmd === "call") {
      const toolName = args[1];
      if (!toolName) throw new Error("Missing <tool_name>");
      const { toolArgs, wait, waitTimeoutSec, profile } = await parseFlags(args.slice(2));
      const res = await rpcCall(
        "tools/call",
        { name: "hub_invoke_tool", arguments: { tool_name: toolName, arguments: toolArgs } },
        profile
      );
      const result = res.result ?? res;
      if (wait) {
        const jobId = extractJobId(result);
        if (jobId) {
          const finalOut = await waitForJob(jobId, waitTimeoutSec);
          console.log(JSON.stringify(finalOut, null, 2));
          return;
        }
      }
      console.log(JSON.stringify(result, null, 2));
      return;
    }
    throw new Error(`Unknown command: ${cmd}`);
  } catch (err) {
    console.error(JSON.stringify({ ok: false, error: err.message }, null, 2));
    process.exit(1);
  }
}

main();
