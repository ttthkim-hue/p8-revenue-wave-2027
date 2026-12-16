import json
import os
import subprocess

out = {}
for name, cmd in [
    ("gh_auth", ["gh", "auth", "status"]),
    ("wrangler_cfg", ["cmd", "/c", "dir", os.path.expanduser(r"~\AppData\Roaming\xdg.config\.wrangler\config")]),
]:
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=8)
        out[name] = {"rc": p.returncode, "out": (p.stdout + p.stderr)[:400]}
    except Exception as e:
        out[name] = {"err": str(e)}

with open(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027\turn6_cli_check.json", "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, indent=2)
