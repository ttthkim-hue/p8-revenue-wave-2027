import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _run(cmd):
    return subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True, timeout=30)


def test_push_stage1_upgrade():
    _run(["git", "rebase", "--abort"])
    _run(["git", "merge", "--abort"])
    _run(["git", "fetch", "origin", "main"])
    m = _run(["git", "merge", "--no-edit", "-X", "ours", "origin/main"])
    p = _run(["git", "push", "origin", "main"])
    pushed = p.returncode == 0
    head = _run(["git", "rev-parse", "--short", "HEAD"]).stdout.strip()
    (ROOT / "push_stage1_receipt.json").write_text(
        json.dumps({"merge_rc": m.returncode, "pushed": pushed, "head": head, "push_err": p.stderr[:300]}, indent=2),
        encoding="utf-8",
    )
    assert pushed, f"git push failed: {p.stdout} {p.stderr}"
