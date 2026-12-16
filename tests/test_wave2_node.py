import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def test_slopshield_node():
    proc = subprocess.run(
        ["node", "--test", "test_slopshield.mjs"],
        cwd=str(ROOT / "slopshield"),
        capture_output=True,
        text=True,
        timeout=20,
    )
    assert proc.returncode == 0, f"stdout:\n{proc.stdout}\nstderr:\n{proc.stderr}"

def test_c2pa_verify_node():
    proc = subprocess.run(
        ["node", "--test", "test_c2pa.mjs"],
        cwd=str(ROOT / "c2pa_verify"),
        capture_output=True,
        text=True,
        timeout=20,
    )
    assert proc.returncode == 0, f"stdout:\n{proc.stdout}\nstderr:\n{proc.stderr}"
