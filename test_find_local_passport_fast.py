import json
import os

dl = r"C:\Users\ttthk\Downloads"
items = []
for fn in os.listdir(dl):
    p = os.path.join(dl, fn)
    if os.path.isfile(p):
        st = os.stat(p)
        if "passport" in fn.lower() or "여권" in fn.lower() or st.st_mtime > 1797400000:
            items.append({"name": fn, "path": p, "size": st.st_size, "mtime": st.st_mtime})
items.sort(key=lambda x: x["mtime"], reverse=True)
with open(r"C:\AI-Native\workspaces\SOLVER_VV_ENGINE\personal_products\p8_revenue_wave_2027\local_passport_check.json", "w", encoding="utf-8") as f:
    json.dump({"newest_or_passport": items[:15]}, f, ensure_ascii=False, indent=2)
