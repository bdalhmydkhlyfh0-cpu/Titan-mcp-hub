# Security Policy

## Local-First Security Architecture

TITAN MCP Hub is engineered for strict local privacy and least-privilege execution:

- **Loopback-Only by Default:** The MCP Gateway (`127.0.0.1:3008`), WebUI (`127.0.0.1:3009`), and optional Photoshop UXP WebSocket bridge (`127.0.0.1:3018`) bind exclusively to localhost.
- **Zero Telemetry:** No analytics, crash dumps, project metadata, or prompts are transmitted to any external server.
- **Mandatory Authentication:** Local HTTP MCP endpoints enforce per-installation bearer token authentication. Unauthenticated or invalid requests fail closed with `401`/`403`.
- **Execution Safety:**
  - Adobe ExtendScript execution is guarded by per-application mutex locks and strict timeouts to prevent modal-dialog hangs.
  - SVG imports are sanitized to strip unsafe `<script>` and problematic `<filter>` blocks prior to opening in Illustrator.
  - All release binaries are published with `SHA256SUMS.txt` and a Software Bill of Materials (`SBOM.json`).

## Verifying Downloads

Always verify the SHA-256 hash of downloaded binaries against `SHA256SUMS.txt` attached to each official GitHub Release:

```powershell
Get-FileHash .\TITAN-MCP-Hub-v0.1.0-alpha-win-x64.exe -Algorithm SHA256
```

## Reporting a Vulnerability

Please **do not** disclose security vulnerabilities in public GitHub Issues. Use GitHub's private **Security Advisories** tab (`Security -> Report a vulnerability`) with:
1. Affected version (`v0.1.0-alpha` or later)
2. Minimal reproduction steps
3. Potential impact

We aim to acknowledge reports within 48 hours and ship verified patches promptly.
