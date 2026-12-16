import json
import urllib.request

res = {}
try:
    with urllib.request.urlopen("http://127.0.0.1:9222/json/version", timeout=2) as r:
        res["cdp_9222"] = {"ok": True, "status": r.status, "body": r.read().decode("utf-8", "replace")[:300]}
except Exception as e:
    res["cdp_9222"] = {"ok": False, "err": type(e).__name__, "msg": str(e)[:120]}

try:
    req = urllib.request.Request(
        "https://meshforge-wasm-pseo.pages.dev/",
        headers={"User-Agent": "Mozilla/5.0"}
    )
    with urllib.request.urlopen(req, timeout=5) as r:
        res["pages_dev"] = {"ok": True, "status": r.status}
except Exception as e:
    res["pages_dev"] = {"ok": False, "err": type(e).__name__, "msg": str(e)[:120]}

with open(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027\turn6_state_check.json", "w", encoding="utf-8") as f:
    json.dump(res, f, ensure_ascii=False, indent=2)
