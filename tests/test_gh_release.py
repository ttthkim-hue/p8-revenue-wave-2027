import subprocess
from pathlib import Path

def test_create_draft_release():
    cra_dir = Path(__file__).resolve().parents[1] / "cra_sbom_gate"
    # Check if release v0.1.0 exists; if not, create draft
    chk = subprocess.run(["gh", "release", "view", "v0.1.0"], cwd=str(cra_dir), capture_output=True, text=True, timeout=15)
    if chk.returncode != 0:
        cr = subprocess.run(
            [
                "gh", "release", "create", "v0.1.0", "--draft",
                "--title", "v0.1.0 - EU CRA & BSI TR-03183-2 SBOM/VEX Gate",
                "--notes", "Deterministic Rust CLI & GitHub Action for EU Cyber Resilience Act (CRA) compliance: validates CycloneDX SBOMs against BSI TR-03183-2, matches CISA KEV vulnerabilities, and generates CSAF 2.0 VEX + ENISA 24h early-warning JSON.",
            ],
            cwd=str(cra_dir),
            capture_output=True,
            text=True,
            timeout=20,
        )
        assert cr.returncode == 0, cr.stdout + cr.stderr
