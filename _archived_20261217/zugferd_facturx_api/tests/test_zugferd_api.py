import base64
import hashlib
import hmac
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from fastapi.testclient import TestClient
from zugferd_facturx_api.app import app

client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["en16931"] is True


def test_generate_and_validate_roundtrip():
    payload = {
        "invoice_number": "INV-2026-0042",
        "issue_date_yyyymmdd": "20261216",
        "due_date_yyyymmdd": "20270115",
        "currency": "EUR",
        "profile": "FACTURX_COMFORT",
        "seller_name": "K-Tech GmbH",
        "seller_country": "DE",
        "seller_vat_id": "DE123456789",
        "buyer_name": "Atelier Paris SAS",
        "buyer_country": "FR",
        "buyer_vat_id": "FR12345678901",
        "lines": [
            {"line_id": "1", "name": "Cloud CAD Seat", "quantity": "2", "unit_code": "C62", "unit_price": "100.00", "vat_rate_pct": "19.00"},
            {"line_id": "2", "name": "Onboarding", "quantity": "1", "unit_code": "C62", "unit_price": "50.00", "vat_rate_pct": "19.00"},
        ],
    }
    r = client.post("/v1/generate", json=payload, headers={"x-api-key": "sandbox_dev_key"})
    assert r.status_code == 200
    data = r.json()
    assert data["valid"] is True
    assert data["summary"]["net_total"] == "250.00"
    assert data["summary"]["tax_total"] == "47.50"
    assert data["summary"]["grand_total"] == "297.50"

    pdf_bytes = base64.b64decode(data["pdfa3_base64"])
    assert pdf_bytes.startswith(b"%PDF-1.7")
    assert b"/AFRelationship /Alternative" in pdf_bytes
    assert b"pdfaid:part>3</pdfaid:part>" in pdf_bytes

    r_val = client.post("/v1/validate", json={"pdf_base64": data["pdfa3_base64"]}, headers={"x-api-key": "sandbox_dev_key"})
    assert r_val.status_code == 200
    v = r_val.json()
    assert v["valid"] is True
    assert v["source"] == "pdf"
    assert v["summary"]["grand_total"] == "297.50"


def test_auth_and_paddle_webhook(monkeypatch):
    r_unauth = client.post("/v1/validate", json={"xml_base64": ""})
    assert r_unauth.status_code == 401

    monkeypatch.setenv("PADDLE_WEBHOOK_SECRET", "pdl_test_secret")
    body = b'{"event_type":"subscription.created"}'
    ts = str(int(time.time()))
    sig = hmac.new(b"pdl_test_secret", f"{ts}:".encode() + body, hashlib.sha256).hexdigest()
    r_ok = client.post("/webhooks/paddle", content=body, headers={"paddle-signature": f"ts={ts};h1={sig}"})
    assert r_ok.status_code == 200
    assert r_ok.json()["received"] is True

    r_bad = client.post("/webhooks/paddle", content=body, headers={"paddle-signature": f"ts={ts};h1=deadbeef"})
    assert r_bad.status_code == 401


def test_math_mismatch_rejected():
    bad_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" '
        'xmlns:ram="urn:un:unece:uncefact:data:standard:ReusableAggregateBusinessInformationEntity:100">'
        '<rsm:ExchangedDocumentContext><ram:GuidelineSpecifiedDocumentContextParameter><ram:ID>urn:cen.eu:en16931:2017</ram:ID></ram:GuidelineSpecifiedDocumentContextParameter></rsm:ExchangedDocumentContext>'
        '<rsm:ExchangedDocument><ram:ID>BAD-1</ram:ID></rsm:ExchangedDocument>'
        '<rsm:SupplyChainTradeTransaction>'
        '<ram:IncludedSupplyChainTradeLineItem><ram:SpecifiedLineTradeSettlement><ram:ApplicableTradeTax><ram:RateApplicablePercent>19.00</ram:RateApplicablePercent></ram:ApplicableTradeTax><ram:SpecifiedTradeSettlementLineMonetarySummation><ram:LineTotalAmount>100.00</ram:LineTotalAmount></ram:SpecifiedTradeSettlementLineMonetarySummation></ram:SpecifiedLineTradeSettlement></ram:IncludedSupplyChainTradeLineItem>'
        '<ram:ApplicableHeaderTradeAgreement><ram:SellerTradeParty><ram:Name>S</ram:Name><ram:SpecifiedTaxRegistration><ram:ID>DE123456789</ram:ID></ram:SpecifiedTaxRegistration></ram:SellerTradeParty><ram:BuyerTradeParty><ram:Name>B</ram:Name></ram:BuyerTradeParty></ram:ApplicableHeaderTradeAgreement>'
        '<ram:ApplicableHeaderTradeSettlement><ram:InvoiceCurrencyCode>EUR</ram:InvoiceCurrencyCode><ram:SpecifiedTradeSettlementHeaderMonetarySummation><ram:LineTotalAmount>100.00</ram:LineTotalAmount><ram:TaxTotalAmount>19.00</ram:TaxTotalAmount><ram:GrandTotalAmount>999.00</ram:GrandTotalAmount></ram:SpecifiedTradeSettlementHeaderMonetarySummation></ram:ApplicableHeaderTradeSettlement>'
        '</rsm:SupplyChainTradeTransaction></rsm:CrossIndustryInvoice>'
    ).encode("utf-8")
    r = client.post(
        "/v1/validate",
        json={"xml_base64": base64.b64encode(bad_xml).decode("ascii")},
        headers={"x-api-key": "sandbox_dev_key"},
    )
    assert r.status_code == 200
    assert r.json()["valid"] is False
    assert any("BR-CO-15" in e for e in r.json()["errors"])
