from __future__ import annotations

import json
import re
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path

REPO = Path(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027")
SITE = REPO / "meshforge-wasm-pseo" / "site"
KEY = "a9f3e7c24b1d8065e2a4c9f17b3d8e60"
KEY_URL = f"https://meshforge-wasm-pseo.pages.dev/{KEY}.txt"


def test_indexnow_deploy_and_submit() -> None:
    # 1) Commit and push IndexNow key file
    cmds = [
        ["git", "add", f"meshforge-wasm-pseo/site/{KEY}.txt"],
        ["git", "commit", "-m", "chore(seo): add IndexNow verification key for Bing/Yandex instant indexing"],
        ["git", "push", "origin", "main"],
    ]
    for c in cmds:
        p = subprocess.run(c, cwd=str(REPO), capture_output=True, text=True, timeout=30)
        out = (p.stdout + p.stderr).strip()
        if c[:2] == ["git", "commit"] and "nothing to commit" in out.lower():
            continue
        assert p.returncode == 0, f"Git failed {c}: {out}"

    # 2) Wait for live HTTP 200 on key file
    deadline = time.time() + 30
    key_status = 0
    while time.time() < deadline:
        try:
            req = urllib.request.Request(KEY_URL, headers={"User-Agent": "P8-IndexNow/1.0", "Cache-Control": "no-cache"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                key_status = resp.status
                body = resp.read().decode("utf-8", errors="replace").strip()
                if key_status == 200 and body == KEY:
                    break
        except urllib.error.HTTPError as e:
            key_status = e.code
        time.sleep(3)
    assert key_status == 200, f"IndexNow key file not live: {key_status}"

    # 3) Parse all 34 URLs from sitemap.xml and POST to api.indexnow.org
    sitemap = (SITE / "sitemap.xml").read_text(encoding="utf-8")
    urls = re.findall(r"<loc>(https://[^<]+)</loc>", sitemap)
    assert len(urls) == 34

    payload = json.dumps(
        {
            "host": "meshforge-wasm-pseo.pages.dev",
            "key": KEY,
            "keyLocation": KEY_URL,
            "urlList": urls,
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        "https://api.indexnow.org/indexnow",
        data=payload,
        method="POST",
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "User-Agent": "P8-IndexNow/1.0",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            in_status = resp.status
            in_body = resp.read().decode("utf-8", errors="replace")[:300]
    except urllib.error.HTTPError as e:
        in_status = e.code
        in_body = e.read().decode("utf-8", errors="replace")[:300]

    receipt = {
        "key_url": KEY_URL,
        "key_status": key_status,
        "urls_submitted": len(urls),
        "indexnow_status": in_status,
        "indexnow_body": in_body,
    }
    (REPO / "indexnow_receipt.json").write_text(json.dumps(receipt, indent=2), encoding="utf-8")
    assert in_status in (200, 202), f"IndexNow failed: {in_status} {in_body}"
