import json, subprocess
from pathlib import Path

def test_check_latest_runs():
    p = subprocess.run(
        ["gh", "run", "list", "--repo", "ttthkim-hue/p8-revenue-wave-2027", "--limit", "5", "--json", "databaseId,status,conclusion,name,headSha,createdAt"],
        capture_output=True, text=True, timeout=15
    )
    assert p.returncode == 0
    runs = json.loads(p.stdout)
    failed = [r for r in runs if r.get("conclusion") == "failure"]
    fail_log = ""
    if failed:
        l = subprocess.run(
            ["gh", "run", "view", str(failed[0]["databaseId"]), "--repo", "ttthkim-hue/p8-revenue-wave-2027", "--log-failed"],
            capture_output=True, text=True, timeout=20
        )
        fail_log = (l.stdout + l.stderr)[:2000]
    Path("ci_runs_1532.json").write_text(json.dumps({"runs": runs, "latest_fail_log": fail_log}, indent=2))
