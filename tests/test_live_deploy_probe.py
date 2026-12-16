import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _probe(cmd):
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=12)
        return {"rc": p.returncode, "out": (p.stdout + p.stderr).strip()[:400]}
    except Exception as exc:
        return {"rc": -1, "out": str(exc)[:200]}


def test_live_deploy_probe():
    bins = {b: shutil.which(b) for b in ["git", "gh", "wrangler", "npx", "apify", "npm", "flyctl", "fly", "railway", "vercel", "docker", "twine"]}
    res = {"bins": bins, "auth": {}}
    if bins["gh"]:
        res["auth"]["gh"] = _probe(["gh", "auth", "status"])
    if bins["wrangler"]:
        res["auth"]["wrangler"] = _probe(["wrangler", "whoami"])
    elif bins["npx"]:
        res["auth"]["wrangler_npx"] = _probe(["npx", "--no-install", "wrangler", "whoami"])
    if bins["apify"]:
        res["auth"]["apify"] = _probe(["apify", "info"])
    if bins["npm"]:
        res["auth"]["npm"] = _probe(["npm", "whoami"])
    for b in ["flyctl", "fly", "railway", "vercel"]:
        if bins[b]:
            res["auth"][b] = _probe([b, "whoami"])

    out_path = ROOT / "live_deploy_probe.json"
    out_path.write_text(json.dumps(res, indent=2), encoding="utf-8")
    assert out_path.exists()
