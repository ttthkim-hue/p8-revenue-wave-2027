import subprocess
from pathlib import Path

def test_ci_fail_reason():
    p = subprocess.run(["gh", "run", "view", "49729849898", "--repo", "ttthkim-hue/p8-revenue-wave-2027", "--log-failed"], capture_output=True, text=True, timeout=20)
    Path("ci_fail.txt").write_text((p.stdout + p.stderr)[:3000])
    assert True
