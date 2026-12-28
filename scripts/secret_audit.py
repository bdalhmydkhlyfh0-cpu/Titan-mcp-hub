# Pre-Publish Secret & IP Leak Auditor for TITAN MCP Hub
# Ensures ZERO leaked tokens, private paths, or raw proprietary engine files exist in the public repo.
import os
import re
import sys

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FORBIDDEN_PATTERNS = [
    (r"C:\\Users\\[A-Za-z0-9_.-]+", "Hardcoded Windows user path"),
    (r"D:\\اداتي|D:\\الاداة الجديدة|D:\\مجلد جديد", "Private local Arabic drive path"),
    (r"\.ts\.net", "Private Tailscale Funnel domain"),
    (r"ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}", "GitHub personal access token"),
    (r"sk-[A-Za-z0-9]{20,}", "API secret key"),
    (r"BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY", "Private cryptographic key"),
    (r"oauth_store\.json|platform_secrets\.json|ckwg_config\.json", "Internal secret config filename"),
    (r"v23\.0 STABLE", "Stale legacy version string"),
]

FORBIDDEN_FILES = {
    "secure_gateway.py",
    "web_dashboard.py",
    "lazy_mcp_manager.py",
    "adobe_mcp_server.py",
    "oauth_store.json",
    "platform_secrets.json",
    "hub_key.pem",
    "local_offline_index.db",
}


def main() -> int:
    findings = []
    for dp, dns, fns in os.walk(REPO_ROOT):
        dns[:] = [d for d in dns if d not in (".git", "node_modules", "__pycache__")]
        for fn in fns:
            full = os.path.join(dp, fn)
            rel = os.path.relpath(full, REPO_ROOT)
            if rel.replace("\\", "/") in ("scripts/secret_audit.py", ".gitignore"):
                continue
            if fn in FORBIDDEN_FILES:
                findings.append((rel, 0, f"Forbidden proprietary/secret file: {fn}"))
                continue
            if os.path.getsize(full) > 2 * 1024 * 1024:
                continue
            try:
                with open(full, "r", encoding="utf-8", errors="ignore") as f:
                    text = f.read()
            except Exception:
                continue
            for pat, label in FORBIDDEN_PATTERNS:
                for m in re.finditer(pat, text, re.IGNORECASE):
                    line_no = text.count("\n", 0, m.start()) + 1
                    findings.append((rel, line_no, f"{label}: {m.group(0)[:60]}"))
    if findings:
        print("AUDIT FAILED — ISSUES FOUND:")
        for rel, ln, msg in findings:
            print(f"  [FAIL] {rel}:{ln} -> {msg}")
        return 1
    print("AUDIT PASSED: 0 secrets, 0 private paths, 0 proprietary core files in public repo.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
