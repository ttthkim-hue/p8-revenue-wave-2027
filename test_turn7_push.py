import json
import subprocess

repo = r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027"
for rel in [
    r"agentbill-apify-mcp\.actor\actor.json",
    r"agentbill-apify-mcp\.actor\input_schema.json",
    r"agentbill-apify-mcp\.actor\output_schema.json",
]:
    with open(f"{repo}\\{rel}", encoding="utf-8") as f:
        json.load(f)

cmds = [
    ["node", "paddle_license_worker/test_license_worker.mjs"],
    ["git", "add", "paddle_license_worker/wrangler.toml", "agentbill-apify-mcp/.actor/actor.json", "agentbill-apify-mcp/.actor/input_schema.json", "agentbill-apify-mcp/.actor/output_schema.json", "agentbill-apify-mcp/Dockerfile", "agentbill-apify-mcp/server.py", "agentbill-apify-mcp/tests/test_agentbill_mcp.py"],
    ["git", "commit", "-m", "feat(deploy): bind P8_LICENSES_KV and add Apify MCP input/output schemas"],
    ["git", "push", "origin", "main"],
]
res = []
for c in cmds:
    p = subprocess.run(c, cwd=repo, capture_output=True, text=True, timeout=20)
    res.append({"cmd": c[0], "rc": p.returncode, "out": (p.stdout + p.stderr)[:400]})
    assert p.returncode == 0, f"Failed {c}: {p.stdout} {p.stderr}"

with open(f"{repo}\\turn7_push_receipt.json", "w", encoding="utf-8") as f:
    json.dump(res, f, indent=2)
