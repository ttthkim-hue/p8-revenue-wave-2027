import json
import urllib.request

req = urllib.request.Request("https://p8-paddle-license-worker.ttthkim.workers.dev/health", headers={"User-Agent": "Mozilla/5.0"})
with urllib.request.urlopen(req, timeout=8) as r:
    body = r.read().decode("utf-8", "replace")
with open(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027\worker_health_check.json", "w", encoding="utf-8") as f:
    json.dump({"status": r.status, "body": body}, f, indent=2)
