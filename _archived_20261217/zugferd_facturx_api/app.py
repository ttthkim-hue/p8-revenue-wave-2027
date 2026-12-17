from __future__ import annotations

import base64
import hashlib
import json
import os
from decimal import Decimal
from typing import List, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from pydantic import BaseModel, Field

from pdfua_fix.remediate import audit_pdfua, patch_pdfua_minimal
from .auth import verify_api_access, verify_paddle_signature
from .en16931 import InvoiceInput, InvoiceLine, build_en16931_xml, validate_en16931_xml
from .license_store import check_license_key, upsert_license_from_paddle
from .pdfa3 import build_pdfa3_with_embedded_xml, extract_embedded_xml

app = FastAPI(title="ZUGFeRD / Factur-X & PDF/UA Commercial API", version="1.1.0")


class LineItemReq(BaseModel):
    line_id: str
    name: str
    quantity: str = Field(..., examples=["2"])
    unit_code: str = "C62"
    unit_price: str = Field(..., examples=["100.00"])
    vat_rate_pct: str = Field(..., examples=["19.00"])


class GenerateInvoiceReq(BaseModel):
    invoice_number: str
    issue_date_yyyymmdd: str
    due_date_yyyymmdd: Optional[str] = None
    currency: str = "EUR"
    profile: str = "FACTURX_COMFORT"
    seller_name: str
    seller_country: str = "DE"
    seller_vat_id: str
    buyer_name: str
    buyer_country: str = "FR"
    buyer_vat_id: Optional[str] = None
    lines: List[LineItemReq]


class ValidatePayloadReq(BaseModel):
    pdf_base64: Optional[str] = None
    xml_base64: Optional[str] = None


class PdfUaReq(BaseModel):
    pdf_base64: str
    lang: str = "en-US"
    title: str = "Accessible Document"


class LicenseVerifyReq(BaseModel):
    license_key: str
    product_code: Optional[str] = None


@app.get("/health")
def health():
    return {"status": "ok", "service": "p8-commercial-api", "en16931": True, "pdfua": True}


@app.post("/v1/generate")
def generate_einvoice(req: GenerateInvoiceReq, caller: str = Depends(verify_api_access)):
    inv = InvoiceInput(
        invoice_number=req.invoice_number,
        issue_date_yyyymmdd=req.issue_date_yyyymmdd,
        due_date_yyyymmdd=req.due_date_yyyymmdd,
        currency=req.currency,
        profile=req.profile,
        seller_name=req.seller_name,
        seller_country=req.seller_country,
        seller_vat_id=req.seller_vat_id,
        buyer_name=req.buyer_name,
        buyer_country=req.buyer_country,
        buyer_vat_id=req.buyer_vat_id,
        lines=[
            InvoiceLine(
                line_id=l.line_id,
                name=l.name,
                quantity=Decimal(l.quantity),
                unit_code=l.unit_code,
                unit_price=Decimal(l.unit_price),
                vat_rate_pct=Decimal(l.vat_rate_pct),
            )
            for l in req.lines
        ],
    )
    try:
        xml_bytes = build_en16931_xml(inv)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

    validation = validate_en16931_xml(xml_bytes)
    pdf_bytes = build_pdfa3_with_embedded_xml(
        xml_bytes=xml_bytes,
        invoice_number=req.invoice_number,
        seller_name=req.seller_name,
        grand_total=validation["summary"]["grand_total"],
        currency=req.currency,
    )
    return {
        "caller": caller,
        "valid": validation["valid"],
        "summary": validation["summary"],
        "xml_base64": base64.b64encode(xml_bytes).decode("ascii"),
        "pdfa3_base64": base64.b64encode(pdf_bytes).decode("ascii"),
        "pdfa3_sha256": hashlib.sha256(pdf_bytes).hexdigest(),
    }


@app.post("/v1/validate")
def validate_einvoice(req: ValidatePayloadReq, caller: str = Depends(verify_api_access)):
    if req.xml_base64:
        xml_bytes = base64.b64decode(req.xml_base64)
        return {"caller": caller, "source": "xml", **validate_en16931_xml(xml_bytes)}
    if req.pdf_base64:
        pdf_bytes = base64.b64decode(req.pdf_base64)
        xml_bytes = extract_embedded_xml(pdf_bytes)
        if not xml_bytes:
            return {"caller": caller, "source": "pdf", "valid": False, "errors": ["No embedded EN 16931 XML found in PDF/A-3"]}
        return {"caller": caller, "source": "pdf", **validate_en16931_xml(xml_bytes)}
    raise HTTPException(status_code=400, detail="Provide either pdf_base64 or xml_base64")


@app.post("/v1/pdfua/audit")
def pdfua_audit(req: PdfUaReq, caller: str = Depends(verify_api_access)):
    pdf_bytes = base64.b64decode(req.pdf_base64)
    res = audit_pdfua(pdf_bytes)
    return {"caller": caller, "compliant": res.compliant, "missing_rules": res.missing_rules}


@app.post("/v1/pdfua/remediate")
def pdfua_remediate(req: PdfUaReq, caller: str = Depends(verify_api_access)):
    pdf_bytes = base64.b64decode(req.pdf_base64)
    try:
        fixed = patch_pdfua_minimal(pdf_bytes, lang=req.lang, title=req.title)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    after = audit_pdfua(fixed)
    return {
        "caller": caller,
        "compliant": after.compliant,
        "missing_rules": after.missing_rules,
        "pdf_base64": base64.b64encode(fixed).decode("ascii"),
        "pdf_sha256": hashlib.sha256(fixed).hexdigest(),
    }


@app.post("/v1/license/verify")
def license_verify(req: LicenseVerifyReq):
    res = check_license_key(req.license_key, expected_product=req.product_code)
    if not res.get("valid"):
        raise HTTPException(status_code=403, detail=res)
    return res


@app.post("/webhooks/paddle")
async def paddle_webhook(request: Request, paddle_signature: Optional[str] = Header(default=None)):
    raw = await request.body()
    secret = os.getenv("PADDLE_WEBHOOK_SECRET", "")
    if not verify_paddle_signature(raw, paddle_signature, secret):
        raise HTTPException(status_code=401, detail="Invalid Paddle signature")
    payload = json.loads(raw.decode("utf-8"))
    signing_secret = os.getenv("LICENSE_SIGNING_SECRET", secret)
    provisioned = upsert_license_from_paddle(payload, signing_secret)
    return {"received": True, **provisioned}
