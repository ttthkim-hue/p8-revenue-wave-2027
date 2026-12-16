import json
import subprocess

repo = r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027"
p = subprocess.run(["git", "checkout", "5061d453", "--", "agentbill-apify-mcp"], cwd=repo, capture_output=True, text=True, timeout=8)
assert p.returncode == 0, p.stderr
