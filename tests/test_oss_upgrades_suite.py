import hashlib
import hmac
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from upgrades.dom_drift_canary import compute_dom_fingerprint, resolve_selector_with_fallback
from upgrades.eu_compliance_hardening import (
    scan_pdf_xfa_xxe,
    validate_facturx_1092_preflight,
    verify_c2pa_v2_claim,
)
from upgrades.paddle_x402_guard import apify_ppe_precharge_guard, verify_paddle_signature_v2


def test_paddle_multi_h1_rotation_and_replay():
    secret = "pdl_ntfset_secret_123"
    body = b'{"event_type":"subscription.activated"}'
    ts = 1765860000
    good_h1 = hmac.new(secret.encode(), f"{ts}:".encode() + body, hashlib.sha256).hexdigest()
    header = f"ts={ts};h1=0000deadbeef;h1={good_h1}"

    ok_res = verify_paddle_signature_v2(body, header, secret, tolerance_sec=5, now_ts=ts + 3)
    assert ok_res.valid is True
    assert ok_res.reason == "VERIFIED"

    replay_res = verify_paddle_signature_v2(body, header, secret, tolerance_sec=5, now_ts=ts + 30)
    assert replay_res.valid is False
    assert replay_res.reason == "REPLAY_WINDOW_EXCEEDED"


def test_apify_ppe_precharge_zero_bill_on_invalid():
    billed = []

    def mock_charge(event_name: str, count: int):
        billed.append((event_name, count))
        return {"eventChargeLimitReached": False}

    bad = apify_ppe_precharge_guard({"url": ""}, ["url"], mock_charge, "eu_dpp_check")
    assert bad["ok"] is False
    assert bad["billed_usd"] == 0.0
    assert len(billed) == 0

    good = apify_ppe_precharge_guard({"url": "https://example.com"}, ["url"], mock_charge, "eu_dpp_check")
    assert good["ok"] is True
    assert len(billed) == 1


def test_verapdf_xxe_sanitizer_gate():
    clean_pdf = b"%PDF-1.7\n1 0 obj << /Type /Catalog >> endobj\n%%EOF"
    assert scan_pdf_xfa_xxe(clean_pdf).safe is True

    xxe_pdf = b'%PDF-1.7\n<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]>\n%%EOF'
    res = scan_pdf_xfa_xxe(xxe_pdf)
    assert res.safe is False
    assert len(res.findings) >= 2


def test_facturx_1092_and_c2pa_v2():
    fx = validate_facturx_1092_preflight("58", flavor="ubl-2.1", has_logistics_charges=True)
    assert fx["ok"] is True
    assert fx["payment_label"] == "sepa_credit_transfer"

    v1_rej = verify_c2pa_v2_claim({"claimVersion": 1, "assetSha256": "abc", "signature": "sig"})
    assert v1_rej["valid"] is False
    assert v1_rej["reason"] == "DEPRECATED_C2PA_V1_REJECTED"

    v2_ok = verify_c2pa_v2_claim({"claimVersion": 2, "assetSha256": "abc", "signature": "sig", "aiGeneratedDisclosure": True})
    assert v2_ok["valid"] is True
    assert v2_ok["euAiActArt50Compliant"] is True


def test_dom_drift_canary_self_heal():
    html = "<html><body><main><div data-testid='price-v2'>$29/mo</div></main></body></html>"
    res = resolve_selector_with_fallback(html, "price-card-v1", ["data-testid='price-v2'", "price-amount"])
    assert res.healed is True
    assert res.matched_selector == "data-testid='price-v2'"
    assert res.confidence >= 0.9
    assert len(compute_dom_fingerprint(html)) == 16


def test_x402_worker_node_suite():
    node_bin = shutil.which("node") or r"C:\Users\ttthk\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.EXE"
    proc = subprocess.run([node_bin, "--test", str(ROOT / "upgrades" / "test_x402_worker.mjs")], capture_output=True, text=True, check=False)
    assert proc.returncode == 0, f"Node test failed:\n{proc.stdout}\n{proc.stderr}"
