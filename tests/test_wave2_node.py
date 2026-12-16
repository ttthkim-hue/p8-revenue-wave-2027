import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from upgrades.eu_compliance_hardening import (
    validate_facturx_1092_preflight,
    verify_c2pa_v2_claim,
    scan_pdf_xfa_xxe,
)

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

def test_x402_upgrades_node():
    proc = subprocess.run(
        ["node", "--test", "test_x402_worker.mjs"],
        cwd=str(ROOT / "upgrades"),
        capture_output=True,
        text=True,
        timeout=20,
    )
    assert proc.returncode == 0, f"stdout:\n{proc.stdout}\nstderr:\n{proc.stderr}"

def test_eu_hardening_gates():
    assert validate_facturx_1092_preflight("58", flavor="fr-ctc", has_logistics_charges=True)["ok"] is True
    assert verify_c2pa_v2_claim({"claimVersion": 1, "assetSha256": "a", "signature": "b"})["valid"] is False
    assert verify_c2pa_v2_claim({"claimVersion": 2, "assetSha256": "a", "signature": "b", "aiGeneratedDisclosure": True})["euAiActArt50Compliant"] is True
    assert scan_pdf_xfa_xxe(b"%PDF-1.7\n<!ENTITY xxe SYSTEM \"file:///etc/passwd\">").safe is False
