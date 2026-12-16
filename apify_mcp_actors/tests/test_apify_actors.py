import subprocess
from pathlib import Path

def test_apify_mcp_actors_node():
    actor_dir = Path(__file__).resolve().parents[1]
    proc = subprocess.run(
        ["node", "--test", "test_actors.mjs"],
        cwd=str(actor_dir),
        capture_output=True,
        text=True,
        timeout=20,
    )
    assert proc.returncode == 0, f"stdout:\n{proc.stdout}\nstderr:\n{proc.stderr}"
