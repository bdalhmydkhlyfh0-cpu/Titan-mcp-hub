# TITAN MCP Hub `v0.1.0-alpha`

**The Zero-Setup, Lazy-Loading MCP Gateway & Native Adobe 2024 Automation Engine for Designers and Developers.**

`Release: v0.1.0-alpha` · `Platform: Windows 11 x64` · `Protocol: MCP Streamable HTTP & Stdio` · `Context Tax: -95% (18 Smart Tools)` · `License: Proprietary Community Alpha`

[English](README.md) · [العربية](README.ar.md) · [Designers Guide](docs/DESIGNERS_GUIDE.md) · [Developers Guide](docs/DEVELOPERS_GUIDE.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

## Why TITAN MCP Hub?

Connecting AI assistants (Claude Desktop, Cursor, VS Code, Windsurf, Gemini) to real desktop creative and engineering applications hits two major bottlenecks today:

1. **The MCP Tools Tax (Context Bloat & Idle RAM/VRAM Drain):** Exposing hundreds of MCP tools upfront consumes 50,000–130,000+ context tokens on every turn, degrades LLM tool-selection accuracy ("Lost in the Middle"), and keeps heavy background servers eating RAM/VRAM even when idle.
2. **Fragile Desktop Creative Bridges:** Standard Adobe scripting covers only a fraction of Photoshop and Illustrator, breaks on Arabic RTL typography, hangs on modal dialogs, and fails on multi-drive Windows installations.

**TITAN MCP Hub** solves both in a single, zero-dependency Windows x64 release — **no Python installation, no virtual environments, and no complex setup required.**

## Architecture

```mermaid
flowchart LR
    Client["AI Client\nClaude · Cursor · VS Code · Gemini"] -->|Streamable HTTP / CLI| GW["TITAN Lazy Gateway\n127.0.0.1:3008\nSmart Profile <= 18 Tools"]
    GW --> BM25["SQLite FTS5 / BM25\nInstant Tool Index (<10ms)"]
    GW --> Lock["Resource Lock Manager\n& Async Job Queue"]
    GW -->|Eager · Always Warm| Core["Adobe 2024 Bridge\n28 Native Tools"]
    GW -->|Lazy · On-Demand + 20m Sleep| Ext["Optional Domain Servers\nAuto-Wake & Idle Reap"]
    Core -->|COM ActionManager + UXP WS :3018| PS["Adobe Photoshop 2024"]
    Core -->|COM ES3 + 793 MenuCmds + .aia + LiveEffectXML| AI["Adobe Illustrator 2024"]
```

## Key Capabilities (`v0.1.0-alpha`)

### 1. Solving the MCP Tools Tax (3-Layer Lazy Gateway)
| Layer | Mechanism | Impact |
| :--- | :--- | :--- |
| **Smart Meta-Surface** | Default `?profile=smart` exposes `<= 18` curated core & router tools (`hub_list_domains`, `hub_search_tools`, `hub_invoke_tool`, `hub_server_status`) | **~95% reduction** in baseline tool-schema tokens |
| **Instant Local Discovery** | Local SQLite FTS5/BM25 schema cache searches the full catalog in `<10ms` | Zero tool-selection drift across large toolsets |
| **On-Demand Spawning & Auto-Sleep** | Lightweight servers stay `warm`; heavy domain servers stay `sleeping_cached` until first invocation, then auto-sleep after 20 min idle | Zero idle RAM/VRAM waste on 6GB–8GB GPUs |
| **Granular Domain Profiles** | Connect with `?profile=smart`, `adobe`, `coding`, or `all` | Clean per-workflow isolation |

### 2. Native Adobe 2024 Automation (28 Production Tools)
- **Adobe Photoshop 2024 — Dual-Engine Bridge:**
  - **Zero-Setup ActionManager Engine:** Controls layers, Smart Objects, Select Subject, masks, non-destructive adjustment layers (Curves, Levels, LUTs), filters, layer styles, Camera Raw, and Arabic RTL World-Ready Layout out of the box.
  - **Optional Turbo UXP WebSocket Bridge (port `3018`):** Sub-50ms `batchPlay` execution inside `executeAsModal`, with automatic fallback when the UXP panel is not loaded.
  - **Closed-Loop Visual QA:** Built-in `adobe_ps_snapshot` exports a downscaled canvas preview so AI agents can visually inspect and self-correct their edits.
- **Adobe Illustrator 2024 — Triple-Layer Bridge:**
  - **Full COM ES3 DOM (`Illustrator.Application.28`):** Documents, artboards, Bézier paths, compound paths, swatches, gradients, and multi-drive auto-discovery (`C:\` & `D:\`).
  - **793 Native Menu Commands (`app.executeMenuCommand`):** Searchable registry covering Expand Appearance, Outline Stroke, Clipping Masks, Arrange, Select Same, and more.
  - **Dynamic `.aia` Pathfinder Injector & `LiveEffectXML`:** Executes native Pathfinder operations (`unite`, `minus_front`, `divide`, `crop`) via temporary self-cleaning actions and applies non-destructive Live Effects (`drop_shadow`, `offset_path`, `round_corners`, `gaussian_blur`) with zero modal popups.
  - **Built-in Safeguards:** UTF-8 BOM for Arabic RTL typography, SVG `<filter>` sanitization, `.ai`-before-`.svg`/`.pdf` save-order enforcement, and `adobe_ai_snapshot` visual QA.

### 3. Developer-First Local CLI (`cli/titan-cli.mjs`)
- Pure **Node.js 18+ ESM** (zero `npm install`, zero external dependencies).
- Immune to Windows PowerShell JSON quote stripping via `--args-b64` and `--stdin`.
- Built-in `doctor` diagnostics (`<2s` health check for gateway ports, server states, and Adobe multi-drive discovery) and `--wait` auto-polling for background jobs.

## Quick Start

### 1. Download & Launch the Binary
1. Download `TITAN-MCP-Hub-v0.1.0-alpha-win-x64.zip` and `SHA256SUMS.txt` from the GitHub Releases tab.
2. Verify the checksum in PowerShell:
   ```powershell
   Get-FileHash .\TITAN-MCP-Hub-v0.1.0-alpha-win-x64.zip -Algorithm SHA256
   ```
3. Extract the archive and launch `titan-gateway.exe`. The local gateway starts on `127.0.0.1:3008` (WebUI on `127.0.0.1:3009`).

### 2. Verify Everything in 2 Seconds (Zero-Dependency Node.js CLI)
```bash
node cli/titan-cli.mjs doctor
node cli/titan-cli.mjs search "illustrator"
```

### 3. Connect Your AI Client
Ready-to-use configuration templates are included in [`configs/`](configs/):
- **Claude Desktop:** [`configs/claude_desktop_config.json`](configs/claude_desktop_config.json)
- **Cursor:** [`configs/cursor_mcp.json`](configs/cursor_mcp.json)
- **VS Code (Copilot MCP):** [`configs/vscode_mcp.json`](configs/vscode_mcp.json)
- **Windsurf:** [`configs/windsurf_mcp.json`](configs/windsurf_mcp.json)

## Security & Privacy by Design

- **100% Local-First:** Binds strictly to loopback (`127.0.0.1`) by default. Zero telemetry, zero cloud analytics, zero external data uploads.
- **Fail-Closed Auth & Resource Locking:** All MCP requests require a locally generated bearer token; concurrent Adobe/file mutations are serialized via per-application locks.
- **Verifiable Releases:** Every release ships with `SHA256SUMS.txt` and a complete `SBOM.json`.

## License & Intellectual Property

- **Compiled Binaries & Core Engine:** Copyright © 2026 Khalifa. **All Rights Reserved** — Free to use under the [Proprietary Community Alpha License](LICENSE). Reverse engineering, decompilation, redistribution, or unauthorized derivative cloning is strictly prohibited.
- **Public Client CLI & Config Templates (`cli/`, `configs/`, `docs/`):** Provided as reference integration tooling under the repository [LICENSE](LICENSE).
