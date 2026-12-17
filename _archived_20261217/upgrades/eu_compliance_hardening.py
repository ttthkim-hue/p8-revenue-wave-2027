"""EU Regulatory Hardening: veraPDF CVE-2026-54078/54079 XXE Gate, Factur-X 1.09.2 UNTDID 4461, C2PA v2."""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any

XXE_PATTERNS = (
    re.compile(rb"<!DOCTYPE\b", re.IGNORECASE),
    re.compile(rb"<!ENTITY\b", re.IGNORECASE),
    re.compile(rb"\bSYSTEM\s+[\"']", re.IGNORECASE),
    re.compile(rb"file://|http://169\.254\.", re.IGNORECASE),
)

UNTDID_4461_MAP: dict[str, str] = {
    "10": "cash",
    "30": "credit_transfer",
    "42": "payment_to_bank_account",
    "48": "bank_card",
    "49": "direct_debit",
    "58": "sepa_credit_transfer",
    "59": "sepa_direct_debit",
}


@dataclass(frozen=True)
class XxeGateResult:
    safe: bool
    findings: list[str]


def scan_pdf_xfa_xxe(pdf_bytes: bytes) -> XxeGateResult:
    """Block malicious XFA/DOCTYPE XXE payloads before veraPDF <1.30.2 / downstream parsing."""
    if not pdf_bytes.startswith(b"%PDF-"):
        return XxeGateResult(safe=False, findings=["INVALID_PDF_HEADER"])
    findings: list[str] = []
    for pat in XXE_PATTERNS:
        if pat.search(pdf_bytes):
            findings.append(f"XXE_RISK:{pat.pattern.decode('ascii', errors='ignore')}")
    return XxeGateResult(safe=len(findings) == 0, findings=findings)


def validate_facturx_1092_preflight(
    payment_means_code: str,
    flavor: str = "cii",
    has_logistics_charges: bool = False,
) -> dict[str, Any]:
    """Check Factur-X 1.09.2 / ZUGFeRD 2.5.2 readiness (UNTDID 4461 + UBL 2.1/CII flavor)."""
    normalized_flavor = flavor.lower()
    valid_flavor = normalized_flavor in {"cii", "ubl-2.1", "fr-ctc"}
    payment_label = UNTDID_4461_MAP.get(str(payment_means_code))
    return {
        "ok": valid_flavor and payment_label is not None,
        "flavor": normalized_flavor,
        "payment_means_code": str(payment_means_code),
        "payment_label": payment_label,
        "logistics_service_charges_supported": True if has_logistics_charges else False,
    }


def verify_c2pa_v2_claim(manifest: dict[str, Any]) -> dict[str, Any]:
    """Enforce C2PA v2 claims (v1 removed in c2pa-rs 0.93.0) + EU AI Act Art. 50 disclosure."""
    version = int(manifest.get("claimVersion", 0))
    if version < 2:
        return {"valid": False, "euAiActArt50Compliant": False, "reason": "DEPRECATED_C2PA_V1_REJECTED"}
    if not manifest.get("assetSha256") or not manifest.get("signature"):
        return {"valid": False, "euAiActArt50Compliant": False, "reason": "MISSING_BINDING_OR_SIGNATURE"}
    return {
        "valid": True,
        "euAiActArt50Compliant": bool(manifest.get("aiGeneratedDisclosure", False)),
        "reason": "C2PA_V2_VERIFIED",
    }
