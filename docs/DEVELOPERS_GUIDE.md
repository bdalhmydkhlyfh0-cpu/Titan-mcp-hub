# Developers Guide — Lazy MCP Gateway & Local CLI

TITAN MCP Hub is built to eliminate the **MCP Tools Tax** without sacrificing instant access to hundreds of specialized tools.

## 1. How the 3-Layer Lazy Gateway Works

1. **Compact Default Surface (`?profile=smart`):**
   - Exposes `<= 18` tools on `tools/list` (4 meta-routers + high-frequency core tools).
   - Cuts baseline schema tokens by **~95%**, keeping LLM reasoning sharp across long sessions.
2. **Instant Local Discovery (`hub_search_tools`):**
   - Backed by a local SQLite FTS5/BM25 index (`<10ms` query latency).
   - Call `hub_search_tools` with natural keywords (e.g., `"pathfinder"`, `"layer mask"`, `"snapshot"`), then execute via `hub_invoke_tool`.
3. **On-Demand Spawning & Auto-Sleep (`hub_server_status`):**
   - Lightweight servers (`startup_mode: "eager"`) stay warm.
   - Heavy domain servers (`startup_mode: "lazy"`) remain `sleeping_cached` with zero running OS processes until first invoked, and gracefully shut down after `1200s` (20 minutes) of inactivity.

## 2. Granular Profiles

Append `?profile=<name>` to your MCP endpoint:
- `smart` (default): `<= 18` meta-router + core tools.
- `adobe`: Focused Adobe Creative Suite tools (Photoshop, Illustrator, Premiere, After Effects) with zero 3D engine bleed.
- `coding` / `dev`: Focused code navigation, shell, and diagnostics tools.
- `all`: Full catalog (for debugging or clients with native deferred tool loading).

## 3. Zero-Dependency Node.js CLI (`cli/titan-cli.mjs`)

Requires **Node.js 18+** only — zero `npm install` needed.

```bash
# 1. Check gateway health in <2s
node cli/titan-cli.mjs doctor

# 2. Inspect warm vs sleeping_cached servers
node cli/titan-cli.mjs servers

# 3. Search full catalog via local BM25
node cli/titan-cli.mjs search "illustrator"

# 4. Call any tool safely from Windows PowerShell using Base64 JSON (immune to quote stripping)
node cli/titan-cli.mjs call adobe.adobe_list_installed_apps --args-b64 e30=

# 5. Or pipe UTF-8 / Arabic JSON via --stdin
echo '{"query":"offset"}' | node cli/titan-cli.mjs call adobe.adobe_ai_search_menu_commands --stdin
```
