import json, subprocess, time
from pathlib import Path

def test_ci_status():
    time.sleep(8)
    p1 = subprocess.run(["gh", "run", "list", "--repo", "ttthkim-hue/p8-revenue-wave-2027", "--limit", "1", "--json", "status,conclusion,name,url"], capture_output=True, text=True, timeout=15)
    p2 = subprocess.run(["gh", "run", "list", "--repo", "ttthkim-hue/cra-gate", "--limit", "1", "--json", "status,conclusion,name,url"], capture_output=True, text=True, timeout=15)
    Path("ci_latest.json").write_text(json.dumps({"wave": json.loads(p1.stdout), "cra": json.loads(p2.stdout)}, indent=2))
    assert p1.returncode == 0 and p2.returncode == 0
