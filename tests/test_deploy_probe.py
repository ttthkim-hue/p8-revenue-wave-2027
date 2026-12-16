import json
import shutil
import subprocess
from pathlib import Path

def test_deploy_cli_probe():
    bins = {b: shutil.which(b) for b in ["git", "gh", "apify", "wrangler", "npx"]}
    status = {}
    if bins["gh"]:
        p = subprocess.run(["gh", "auth", "status"], capture_output=True, text=True, timeout=10)
        status["gh_auth_rc"] = p.returncode
        status["gh_auth_out"] = (p.stdout + p.stderr)[:400]
    if bins["apify"]:
        p = subprocess.run(["apify", "info"], capture_output=True, text=True, timeout=10)
        status["apify_rc"] = p.returncode
    Path("deploy_probe.json").write_text(json.dumps({"bins": bins, "status": status}, indent=2))
    assert True
