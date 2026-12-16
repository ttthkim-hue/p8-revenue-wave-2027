import json
import subprocess

repo = r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027"
p = subprocess.run(["git", "ls-tree", "-r", "--name-only", "HEAD"], cwd=repo, capture_output=True, text=True, timeout=8)
files = [line for line in p.stdout.splitlines() if "apify" in line.lower() or "agentbill" in line.lower()]
with open(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027\apify_git_check.json", "w", encoding="utf-8") as f:
    json.dump({"files": files[:40], "rc": p.returncode}, f, indent=2)
