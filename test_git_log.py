import json
import subprocess

repo = r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027"
p = subprocess.run(["git", "log", "-n", "5", "--oneline"], cwd=repo, capture_output=True, text=True, timeout=8)
with open(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027\git_log_check.json", "w", encoding="utf-8") as f:
    json.dump({"log": p.stdout.splitlines()}, f, indent=2)
