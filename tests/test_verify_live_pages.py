import json
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_verify_live_pages():
    urls = [
        "https://meshforge-wasm-pseo.pages.dev/",
        "https://meshforge-wasm-pseo.pages.dev/zugferd-facturx.html",
        "https://meshforge-wasm-pseo.pages.dev/pdfua-accessibility.html",
        "https://meshforge-wasm-pseo.pages.dev/eu-cra-sbom-action.html",
        "https://meshforge-wasm-pseo.pages.dev/sitemap.xml",
        "https://meshforge-wasm-pseo.pages.dev/llms.txt",
    ]
    time.sleep(8)
    results = {}
    for u in urls:
        try:
            req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=8) as r:
                body = r.read(300).decode("utf-8", errors="ignore")
                results[u] = {"status": r.status, "ok": True, "has_title": ("EN 16931" in body or "PDF/UA" in body or "CRA" in body or "P8 Compliance" in body or "urlset" in body)}
        except Exception as e:
            results[u] = {"ok": False, "error": repr(e)[:120]}
    (ROOT / "live_pages_verify.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
    assert all(v.get("ok") for v in results.values()), results
