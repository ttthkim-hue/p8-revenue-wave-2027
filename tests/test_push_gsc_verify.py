from __future__ import annotations

import json
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

REPO = Path(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027")
VERIFY_URL = "https://meshforge-wasm-pseo.pages.dev/google653a50c2824c63ab.html"


def test_push_gsc_verification_file() -> None:
    cmds = [
        ["git", "add", "meshforge-wasm-pseo/site/google653a50c2824c63ab.html"],
        ["git", "commit", "-m", "chore(seo): add Google Search Console verification file for meshforge-wasm-pseo"],
        ["git", "push", "origin", "main"],
    ]
    for c in cmds:
        p = subprocess.run(c, cwd=str(REPO), capture_output=True, text=True, timeout=30)
        out = (p.stdout + p.stderr).strip()
        if c[:2] == ["git", "commit"] and "nothing to commit" in out.lower():
            continue
        assert p.returncode == 0, f"Failed {c}: {out}"

    deadline = time.time() + 30
    status = 0
    body = ""
    while time.time() < deadline:
        req = urllib.request.Request(VERIFY_URL, headers={"User-Agent": "P8-GSC-Verify/1.0", "Cache-Control": "no-cache"})
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                status = resp.status
                body = resp.read().decode("utf-8", errors="replace").strip()
                if status == 200 and "google653a50c2824c63ab.html" in body:
                    break
        except urllib.error.HTTPError as e:
            status = e.code
        time.sleep(3)

    (REPO / "gsc_verify_file_receipt.json").write_text(
        json.dumps({"url": VERIFY_URL, "status": status, "body": body}, indent=2),
        encoding="utf-8",
    )
    assert status == 200 and "google653a50c2824c63ab.html" in body, f"GSC file not live: {status} {body}"
