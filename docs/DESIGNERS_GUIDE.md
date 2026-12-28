# Designers Guide — Adobe Photoshop 2024 & Illustrator 2024

TITAN MCP Hub gives AI assistants native, production-safe control over **Adobe Photoshop 2024** and **Adobe Illustrator 2024** on Windows 11 x64 — including multi-drive installations (`C:\` and `D:\`) and full Arabic RTL typography.

## 1. Adobe Illustrator 2024 (Triple-Layer Engine)

Works immediately with **zero plugins** via versioned Windows COM (`Illustrator.Application.28`):

- **Document & Artboard Control (`adobe_ai_document_and_artboards`):** Create RGB/CMYK documents in `mm`, `px`, or `pt` with multi-artboard layouts and guides.
- **Vectors, Gradients & Arabic RTL (`adobe_ai_vector_and_shapes`, `adobe_ai_text_and_arabic`):** Draw Bézier paths, compound shapes, and Arabic RTL text using UTF-8 BOM + Middle Eastern Every-Line Composer.
- **793 Native Menu Commands (`adobe_ai_search_menu_commands`, `adobe_ai_execute_menu_command`):** Trigger native Illustrator commands like Expand Appearance, Outline Stroke, Create Outlines, Clipping Masks, and Select Same.
- **Native Pathfinder & Image Trace (`adobe_ai_pathfinder_and_action`):** Dynamically injects temporary `.aia` actions and cleans them up immediately after execution (`unite`, `minus_front`, `divide`, `crop`, `trim`, `merge`).
- **Non-Destructive Live Effects (`adobe_ai_apply_live_effect`):** Apply Drop Shadow, Offset Path, Round Corners, Gaussian Blur, and Inner/Outer Glow with exact numeric parameters and zero modal popups.
- **Print & Export Safeguards (`adobe_ai_place_and_export`, `adobe_ai_snapshot`):**
  - Strips unsafe `<filter>`/`<script>` tags from input SVGs before opening.
  - Always saves the editable `.ai` master file **before** exporting `.svg` or `.pdf`.
  - Exports a lightweight artboard PNG snapshot so your AI assistant can visually inspect the result.

## 2. Adobe Photoshop 2024 (Dual-Engine Bridge)

- **Zero-Setup Mode:** Works immediately using ActionManager & ExtendScript ES3 (`adobe_ps_layer_ops`, `adobe_ps_selection_and_mask`, `adobe_ps_adjustments_and_filters`, `adobe_ps_text_and_arabic`, `adobe_ps_snapshot`).
- **Optional Turbo UXP WebSocket Mode (`<50ms batchPlay`):**
  1. In Photoshop 2024, open **Edit → Preferences → Plugins**, enable **Enable Developer Mode**, and restart Photoshop.
  2. Open **Adobe UXP Developer Tool (UDT)**, click **Add Plugin**, and select the bundled `engines/photoshop_uxp_bridge/manifest.json` from your TITAN installation folder.
  3. Click **Load** — the panel auto-connects to local port `3018` (`Connected (Turbo)`).

## 3. Recommended Profile for Designers

Connect your AI client using `?profile=adobe` when doing dedicated Photoshop/Illustrator sessions, or keep `?profile=smart` (`<= 18` tools) for mixed daily workflows.
