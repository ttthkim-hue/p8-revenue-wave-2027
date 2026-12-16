from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from pathlib import Path

REPO = Path(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027")
URLS = [
    "https://meshforge-wasm-pseo.pages.dev/sitemap.xml",
    "https://meshforge-wasm-pseo.pages.dev/llms.txt",
    "https://meshforge-wasm-pseo.pages.dev/p8-checkout.js",
    "https://meshforge-wasm-pseo.pages.dev/errors/br-de-15-buyer-reference-error.html",
    "https://meshforge-wasm-pseo.pages.dev/errors/matterhorn-01-001-untagged-real-content.html",
    "https://meshforge-wasm-pseo.pages.dev/errors/eu-cra-article-14-enisa-srp-24h-reporting.html",
]


def fetch(url: str) -> tuple[int, str]:
    req = urllib.request.Request(url, headers={"User-Agent": "P8-Live-Verify/1.0", "Cache-Control": "no-cache"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status, resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        return e.code, ""


def test_live_cloudflare_pages_200() -> None:
    deadline = time.time() + 35
    results = {}
    while time.time() < deadline:
        all_ok = True
        for u in URLS:
            status, body = fetch(u)
            has_placeholder = any(
                bad in body
                for bad in ("REPLACE_WITH_PADDLE_CLIENT_TOKEN", "api.p8compliance.dev", "pri_zugferd_29_monthly")
            )
            url_count = body.count("<url>") if u.endswith("sitemap.xml") else None
            results[u] = {
                "status": status,
                "bytes": len(body),
                "has_placeholder": has_placeholder,
                "url_count": url_count,
                "has_live_checkout_script": "/p8-checkout.js" in body if "/errors/" in u else None,
            }
            if status != 200 or has_placeholder:
                all_ok = False
            if u.endswith("sitemap.xml") and (url_count or 0) < 34:
                all_ok = False
        if all_ok:
            break
        time.sleep(4)

    (REPO / "live_pseo_verify_receipt.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    for u, r in results.items():
        assert r["status"] == 200, f"{u} returned {r['status']}"
        assert not r["has_placeholder"], f"Placeholder found in {u}"
    assert results["https://meshforge-wasm-pseo.pages.dev/sitemap.xml"]["url_count"] == 34
