import json, subprocess
from pathlib import Path

def test_ci_status():
    p = subprocess.run(["gh", "run", "list", "--repo", "ttthkim-hue/p8-revenue-wave-2027", "--limit", "1", "--json", "status,conclusion,name,url"], capture_output=True, text=True, timeout=15)
    Path("ci_latest.json").write_text(p.stdout)
    assert p.returncode == 0
