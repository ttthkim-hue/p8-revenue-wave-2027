import json
import subprocess
from pathlib import Path

def test_check_gh_actions_and_marketplace():
    root = Path(__file__).resolve().parents[1]
    p1 = subprocess.run(["gh", "run", "list", "--repo", "ttthkim-hue/p8-revenue-wave-2027", "--limit", "3", "--json", "status,conclusion,name"], capture_output=True, text=True, timeout=15)
    p2 = subprocess.run(["gh", "release", "view", "v0.1.0", "--repo", "ttthkim-hue/cra-gate", "--json", "tagName,isDraft,url"], capture_output=True, text=True, timeout=15)
    Path("live_gh_check.json").write_text(json.dumps({
        "wave_ci": p1.stdout.strip(),
        "cra_release": p2.stdout.strip(),
    }, indent=2))
    assert p2.returncode == 0
