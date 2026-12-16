import json
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_gh_and_live_urls_probe():
    out = {"repos": [], "live_urls": {}}
    p = subprocess.run(
        ["gh", "repo", "list", "ttthkim-hue", "--limit", "20", "--json", "name,url,isPrivate,description"],
        capture_output=True, text=True, timeout=15
    )
    if p.returncode == 0:
        out["repos"] = json.loads(p.stdout)
    else:
        out["gh_err"] = p.stderr[:300]

    for url in [
        "https://meshforge-wasm-pseo.pages.dev/",
        "https://ttthkim-hue.github.io/tonggwapass/",
        "https://github.com/ttthkim-hue/cra-gate",
        "https://github.com/ttthkim-hue/p8-revenue-wave-2027",
    ]:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=8) as r:
                out["live_urls"][url] = {"status": r.status, "ok": True}
        except Exception as e:
            out["live_urls"][url] = {"ok": False, "error": repr(e)[:150]}

    (ROOT / "gh_live_urls_probe.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
    assert (ROOT / "gh_live_urls_probe.json").exists()
