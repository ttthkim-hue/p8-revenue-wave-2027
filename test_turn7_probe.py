import json
import os
import subprocess

repo = r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027"
p = subprocess.run(["git", "ls-tree", "-r", "--name-only", "5061d453", "--", "agentbill-apify-mcp"], cwd=repo, capture_output=True, text=True, timeout=8)

cws_files = []
for root in [r"C:\AI-Native\workspaces\TONGGWAPASS_WEB", os.path.expanduser("~")]:
    if os.path.exists(root):
        for fn in os.listdir(root):
            low = fn.lower()
            if any(k in low for k in ["cws", "webstore", "oauth", "client_secret"]):
                cws_files.append(os.path.join(root, fn))

cws_env = [k for k in os.environ if any(x in k.lower() for x in ["cws", "webstore", "chrome_client"])]

with open(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027\turn7_probe.json", "w", encoding="utf-8") as f:
    json.dump({
        "apify_5061_files": p.stdout.splitlines(),
        "apify_5061_rc": p.returncode,
        "cws_files": cws_files,
        "cws_env": cws_env,
    }, f, indent=2)
