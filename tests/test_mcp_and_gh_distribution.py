from __future__ import annotations

import json
import subprocess
import urllib.request
from pathlib import Path

REPO = Path(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027")
GH = r"C:\Users\ttthk\AppData\Local\Microsoft\WinGet\Packages\GitHub.cli_Microsoft.Winget.Source_8wekyb3d8bbwe\bin\gh.EXE"


def test_cra_gate_seo_and_glama_raw() -> None:
    # 1) Optimize ttthkim-hue/cra-gate metadata & topics for GitHub Search / Marketplace funnel
    topics = ["eu-cra", "sbom", "cyclonedx", "spdx", "github-action", "rust", "devsecops", "bsi-tr-03183"]
    cmd = [
        GH,
        "repo",
        "edit",
        "ttthkim-hue/cra-gate",
        "--homepage",
        "https://meshforge-wasm-pseo.pages.dev/eu-cra-sbom-action.html",
        "--description",
        "Sub-second Rust GitHub Action for EU Cyber Resilience Act (CRA) & BSI TR-03183-2 SBOM compliance gating.",
    ]
    for t in topics:
        cmd.extend(["--add-topic", t])
    p_cra = subprocess.run(cmd, cwd=str(REPO), capture_output=True, text=True, timeout=25)

    # 2) Verify glama.json is live on GitHub raw main
    glama_url = "https://raw.githubusercontent.com/ttthkim-hue/p8-revenue-wave-2027/main/glama.json"
    req = urllib.request.Request(glama_url, headers={"User-Agent": "P8-Verify/1.0"})
    with urllib.request.urlopen(req, timeout=10) as resp:
        glama_status = resp.status
        glama_body = json.loads(resp.read().decode("utf-8"))

    # 3) Check if Smithery CLI or punkpeye/awesome-mcp-servers API is reachable
    p_punk = subprocess.run(
        [GH, "api", "repos/punkpeye/awesome-mcp-servers", "--jq", "{full_name,stargazers_count,default_branch}"],
        cwd=str(REPO),
        capture_output=True,
        text=True,
        timeout=15,
    )

    receipt = {
        "cra_gate_edit_rc": p_cra.returncode,
        "cra_gate_out": (p_cra.stdout + p_cra.stderr).strip()[:200],
        "glama_raw_status": glama_status,
        "glama_maintainers": glama_body.get("maintainers", []),
        "punkpeye_api_rc": p_punk.returncode,
        "punkpeye_meta": json.loads(p_punk.stdout) if p_punk.returncode == 0 and p_punk.stdout.strip() else {},
    }
    (REPO / "mcp_distribution_receipt.json").write_text(json.dumps(receipt, indent=2), encoding="utf-8")
    assert glama_status == 200 and "ttthkim-hue" in glama_body.get("maintainers", [])
    assert p_cra.returncode == 0, f"cra-gate edit failed: {receipt['cra_gate_out']}"
