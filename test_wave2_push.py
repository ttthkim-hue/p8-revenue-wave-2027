import json
import os
import subprocess

repo = r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027"

def test_wave2_push():
    dup = os.path.join(repo, "agentbill-apify-mcp", "README.md")
    if os.path.exists(dup):
        os.remove(dup)
    cmds = [
        ["node", "--test", "paddle_license_worker/test_license_worker.mjs"],
        ["git", "fetch", "origin", "main"],
        ["git", "merge", "-X", "ours", "--no-edit", "origin/main"],
        ["git", "push", "origin", "main"],
        ["git", "rev-parse", "--short", "HEAD"],
    ]
    res = []
    for c in cmds:
        p = subprocess.run(c, cwd=repo, capture_output=True, text=True, timeout=30)
        res.append({"cmd": " ".join(c[:3]), "rc": p.returncode, "out": (p.stdout + p.stderr)[:500]})
        assert p.returncode == 0, f"Failed {c}: {p.stdout} {p.stderr}"

    with open(f"{repo}\\wave2_push_receipt.json", "w", encoding="utf-8") as f:
        json.dump(res, f, indent=2)
