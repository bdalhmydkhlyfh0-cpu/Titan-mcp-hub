# Changelog

All notable changes to **TITAN MCP Hub** will be documented in this file.

## [0.1.0-alpha] - 2026-12-28

### Added
- **3-Layer Lazy MCP Gateway:**
  - Compact `?profile=smart` surface capped at `<= 18` core & meta-router tools (~95% context token reduction).
  - Local SQLite FTS5/BM25 schema index (`<10ms` full-catalog search via `hub_search_tools`).
  - On-demand lazy server spawning with 20-minute idle auto-sleep reaper (`hub_server_status`).
  - Granular domain profiles (`smart`, `adobe`, `coding`, `all`).
- **Adobe Photoshop 2024 Dual-Engine Bridge:**
  - Zero-setup ActionManager + ExtendScript ES3 bridge (layers, Smart Objects, Select Subject, masks, adjustments, LUTs, filters, Camera Raw, Arabic RTL).
  - Optional Turbo UXP WebSocket `batchPlay` bridge on port `3018` with automatic fallback.
  - Closed-loop visual QA via `adobe_ps_snapshot`.
- **Adobe Illustrator 2024 Triple-Layer Bridge:**
  - Multi-drive auto-discovery (`C:\` & `D:\`) with versioned `Illustrator.Application.28` COM binding.
  - 793 verified `app.executeMenuCommand()` entries searchable via `adobe_ai_search_menu_commands`.
  - Dynamic `.aia` self-cleaning action injector for native Pathfinder & Image Trace.
  - Non-destructive `LiveEffectXML` engine (`drop_shadow`, `offset_path`, `round_corners`, `gaussian_blur`, glows).
  - Arabic RTL World-Ready support, SVG `<filter>` sanitization, `.ai`-before-`.svg`/`.pdf` save-order enforcement, and `adobe_ai_snapshot`.
- **Zero-Dependency Node.js Client CLI (`cli/titan-cli.mjs`):**
  - Works on Node.js 18+ with zero npm packages.
  - PowerShell-safe `--args-b64` and `--stdin` input modes, plus `<2s` `doctor` command.
- **Client Configuration Templates:** Ready-to-use configs for Claude Desktop, Cursor, VS Code, and Windsurf.
