from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

REPO = Path(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027")
SITE = REPO / "meshforge-wasm-pseo" / "site"
GROWTH = REPO / "growth_engine"


def test_build_verify_and_push_pseo() -> None:
    if str(GROWTH) not in sys.path:
        sys.path.insert(0, str(GROWTH))
    from build_pseo_pages import build_site

    # 1) Build all 30 pSEO pages + 34-URL sitemap.xml + llms.txt directly into live site/
    build_receipt = build_site(GROWTH / "pseo_keyword_matrix.json", SITE)
    assert build_receipt["generated_pages"] == 30
    assert build_receipt["total_sitemap_urls"] == 34

    # 2) Verify zero placeholder tokens/URLs across all live site HTML/JS files
    forbidden = [
        "REPLACE_WITH_PADDLE_CLIENT_TOKEN",
        "pri_zugferd_29_monthly",
        "pri_pdfua_19_monthly",
        "pri_cra_pro_49_monthly",
        "api.p8compliance.dev",
    ]
    checked_files = 0
    for p in list(SITE.glob("*.html")) + list((SITE / "errors").glob("*.html")) + [SITE / "p8-checkout.js"]:
        txt = p.read_text(encoding="utf-8")
        for bad in forbidden:
            assert bad not in txt, f"Forbidden placeholder {bad} found in {p}"
        checked_files += 1
    assert checked_files >= 35

    # 3) Verify p8-checkout.js still has the 3 live Price IDs and live Worker URL
    checkout_js = (SITE / "p8-checkout.js").read_text(encoding="utf-8")
    for live_id in [
        "pri_01m9yvh8aevvhm3r1t34age73s",
        "pri_01m9yvjsss1z3w5pam0e6gpzcf",
        "pri_01m9zdtdrgpq7mxf19v84xa9yj",
        "https://p8-paddle-license-worker.ttthkim.workers.dev",
    ]:
        assert live_id in checkout_js, f"Missing live config {live_id}"

    # 4) Run existing worker tests + git add/commit/push to origin/main
    cmds = [
        ["node", "--test", "paddle_license_worker/test_license_worker.mjs"],
        ["git", "add", "glama.json", "growth_engine/pseo_keyword_matrix.json", "growth_engine/build_pseo_pages.py", "meshforge-wasm-pseo/site/errors", "meshforge-wasm-pseo/site/sitemap.xml", "meshforge-wasm-pseo/site/llms.txt"],
        ["git", "commit", "-m", "feat(pseo): wire 30 high-intent compliance pages to live Paddle checkout + glama.json"],
        ["git", "push", "origin", "main"],
        ["git", "rev-parse", "--short", "HEAD"],
    ]
    logs = []
    for cmd in cmds:
        proc = subprocess.run(cmd, cwd=str(REPO), capture_output=True, text=True, timeout=35)
        out = (proc.stdout + proc.stderr).strip()
        logs.append({"cmd": " ".join(cmd[:3]), "rc": proc.returncode, "out": out[:400]})
        if cmd[:2] == ["git", "commit"] and "nothing to commit" in out.lower():
            continue
        assert proc.returncode == 0, f"Command failed {cmd}: {out}"

    receipt = {
        "build": build_receipt,
        "checked_live_files": checked_files,
        "zero_placeholders": True,
        "git_logs": logs,
    }
    (REPO / "pseo_deploy_receipt.json").write_text(json.dumps(receipt, indent=2), encoding="utf-8")
