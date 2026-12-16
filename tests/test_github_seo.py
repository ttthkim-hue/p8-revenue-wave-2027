from __future__ import annotations

import json
import subprocess
from pathlib import Path

REPO = Path(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027")
GH = r"C:\Users\ttthk\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.EXE"


def test_github_repo_seo_and_topics() -> None:
    topics = [
        "en16931",
        "zugferd",
        "factur-x",
        "pdf-ua",
        "eaa-2025",
        "eu-cra",
        "sbom",
        "cyclonedx",
        "mcp-server",
        "wasm",
        "rust",
    ]
    cmd = [
        GH,
        "repo",
        "edit",
        "ttthkim-hue/p8-revenue-wave-2027",
        "--homepage",
        "https://meshforge-wasm-pseo.pages.dev",
        "--description",
        "Zero-upload WASM validators, EN 16931 ZUGFeRD/Factur-X & PDF/UA APIs, EU CRA SBOM Gate, and AgentBill Guard MCP.",
    ]
    for t in topics:
        cmd.extend(["--add-topic", t])
    proc = subprocess.run(cmd, cwd=str(REPO), capture_output=True, text=True, timeout=25)
    out_edit = (proc.stdout + proc.stderr).strip()

    view = subprocess.run(
        [GH, "repo", "view", "ttthkim-hue/p8-revenue-wave-2027", "--json", "name,url,homepageUrl,description,repositoryTopics"],
        cwd=str(REPO),
        capture_output=True,
        text=True,
        timeout=20,
    )
    receipt = {
        "edit_rc": proc.returncode,
        "edit_out": out_edit[:300],
        "view_rc": view.returncode,
        "repo_meta": json.loads(view.stdout) if view.returncode == 0 and view.stdout.strip() else {},
    }
    (REPO / "gh_seo_receipt.json").write_text(json.dumps(receipt, indent=2), encoding="utf-8")
    assert proc.returncode == 0, f"gh repo edit failed: {out_edit}"
