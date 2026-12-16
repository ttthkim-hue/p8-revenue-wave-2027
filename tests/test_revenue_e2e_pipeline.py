import base64
import hashlib
import hmac
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from fastapi.testclient import TestClient
from zugferd_facturx_api.app import app

client = TestClient(app)


def _sign(body: bytes, secret: str) -> str:
    ts = str(int(time.time()))
    sig = hmac.new(secret.encode("utf-8"), f"{ts}:".encode("utf-8") + body, hashlib.sha256).hexdigest()
    return f"ts={ts};h1={sig}"


def test_e2e_paddle_provision_and_api_execution(monkeypatch, tmp_path):
    monkeypatch.setenv("PADDLE_WEBHOOK_SECRET", "e2e_paddle_secret")
    monkeypatch.setenv("LICENSE_SIGNING_SECRET", "e2e_sign_secret")
    monkeypatch.setenv("P8_LICENSE_DB_PATH", str(tmp_path / "e2e_licenses.sqlite3"))

    zug_wh = json.dumps({
        "event_type": "transaction.completed",
        "data": {
            "subscription_id": "sub_e2e_zug",
            "items": [{"price": {"product_id": "pro_01m9ytzmwd2amqwp5z2742cm8r"}}],
        },
    }).encode("utf-8")
    r_wh = client.post("/webhooks/paddle", content=zug_wh, headers={"paddle-signature": _sign(zug_wh, "e2e_paddle_secret")})
    assert r_wh.status_code == 200
    zug_key = r_wh.json()["license_key"]
    assert zug_key.startswith("ZF-PRO-")

    inv_payload = {
        "invoice_number": "INV-E2E-001",
        "issue_date_yyyymmdd": "20261216",
        "currency": "EUR",
        "profile": "FACTURX_COMFORT",
        "seller_name": "MeshForge Studio",
        "seller_country": "DE",
        "seller_vat_id": "DE123456789",
        "buyer_name": "Acme EU",
        "buyer_country": "FR",
        "lines": [{"line_id": "1", "name": "API Plan", "quantity": "1", "unit_code": "C62", "unit_price": "29.00", "vat_rate_pct": "19.00"}],
    }
    r_gen = client.post("/v1/generate", json=inv_payload, headers={"x-api-key": zug_key})
    assert r_gen.status_code == 200
    assert r_gen.json()["caller"] == "paddle_license:zugferd"
    assert r_gen.json()["valid"] is True

    ua_wh = json.dumps({
        "event_type": "subscription.activated",
        "data": {
            "subscription_id": "sub_e2e_ua",
            "items": [{"price": {"product_id": "pro_01m9yv010cyfdn513ywq8z8gps"}}],
        },
    }).encode("utf-8")
    r_ua_wh = client.post("/webhooks/paddle", content=ua_wh, headers={"paddle-signature": _sign(ua_wh, "e2e_paddle_secret")})
    assert r_ua_wh.status_code == 200
    ua_key = r_ua_wh.json()["license_key"]
    assert ua_key.startswith("UA-PRO-")

    raw_pdf = base64.b64encode(b"%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n%%EOF\n").decode("ascii")
    r_ua = client.post("/v1/pdfua/remediate", json={"pdf_base64": raw_pdf, "lang": "en-US", "title": "E2E Doc"}, headers={"x-api-key": ua_key})
    assert r_ua.status_code == 200
    assert r_ua.json()["compliant"] is True

    r_ver = client.post("/v1/license/verify", json={"license_key": zug_key, "product_code": "zugferd"})
    assert r_ver.status_code == 200
    assert r_ver.json()["valid"] is True

    cancel_wh = json.dumps({
        "event_type": "subscription.canceled",
        "data": {
            "subscription_id": "sub_e2e_zug",
            "items": [{"price": {"product_id": "pro_01m9ytzmwd2amqwp5z2742cm8r"}}],
        },
    }).encode("utf-8")
    r_can = client.post("/webhooks/paddle", content=cancel_wh, headers={"paddle-signature": _sign(cancel_wh, "e2e_paddle_secret")})
    assert r_can.status_code == 200
    assert r_can.json()["status"] == "canceled"

    r_revoked = client.post("/v1/generate", json=inv_payload, headers={"x-api-key": zug_key})
    assert r_revoked.status_code == 401

    r_ver_revoked = client.post("/v1/license/verify", json={"license_key": zug_key, "product_code": "zugferd"})
    assert r_ver_revoked.status_code == 403


def test_cloudflare_license_worker_node_suite():
    node_bin = shutil.which("node")
    assert node_bin, "node executable is required"
    worker_test = ROOT / "paddle_license_worker" / "test_license_worker.mjs"
    proc = subprocess.run([node_bin, "--test", str(worker_test)], capture_output=True, text=True, timeout=20)
    assert proc.returncode == 0, f"Node test failed:\n{proc.stdout}\n{proc.stderr}"
