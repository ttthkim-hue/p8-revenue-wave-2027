from __future__ import annotations

import re
from dataclasses import dataclass
from typing import List

from upgrades.eu_compliance_hardening import scan_pdf_xfa_xxe


@dataclass
class PdfUaAudit:
    compliant: bool
    missing_rules: List[str]


def audit_pdfua(pdf_bytes: bytes) -> PdfUaAudit:
    xxe = scan_pdf_xfa_xxe(pdf_bytes)
    if not xxe.safe:
        return PdfUaAudit(compliant=False, missing_rules=xxe.findings)
    missing: List[str] = []
    if b"/Lang (" not in pdf_bytes and b"/Lang(" not in pdf_bytes:
        missing.append("ISO14289_7.2_Lang")
    if b"/MarkInfo" not in pdf_bytes or b"/Marked true" not in pdf_bytes:
        missing.append("ISO14289_7.1_MarkedTrue")
    if b"/StructTreeRoot" not in pdf_bytes:
        missing.append("ISO14289_7.1_StructTreeRoot")
    if b"/DisplayDocTitle true" not in pdf_bytes:
        missing.append("ISO14289_7.1_DisplayDocTitle")
    if b"pdfuaid:part>1</pdfuaid:part>" not in pdf_bytes:
        missing.append("ISO14289_5_XMP_pdfuaid")
    return PdfUaAudit(compliant=len(missing) == 0, missing_rules=missing)


def patch_pdfua_minimal(pdf_bytes: bytes, lang: str = "en-US", title: str = "Accessible Document") -> bytes:
    """Deterministically inject missing PDF/UA-1 catalog & XMP metadata markers after XXE gate."""
    xxe = scan_pdf_xfa_xxe(pdf_bytes)
    if not xxe.safe:
        raise ValueError(f"Blocked unsafe PDF: {xxe.findings}")
    if audit_pdfua(pdf_bytes).compliant:
        return pdf_bytes

    xmp = (
        f'<x:xmpmeta xmlns:x="adobe:ns:meta/">'
        f'<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
        f'<rdf:Description rdf:about="" xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/">'
        f"<pdfuaid:part>1</pdfuaid:part></rdf:Description>"
        f'<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">'
        f"<dc:title>{title}</dc:title></rdf:Description>"
        f"</rdf:RDF></x:xmpmeta>"
    ).encode("utf-8")

    patched_catalog = re.sub(
        rb"/Type\s*/Catalog",
        f"/Type /Catalog /Lang ({lang}) /MarkInfo << /Marked true >> /ViewerPreferences << /DisplayDocTitle true >> /StructTreeRoot << /Type /StructTreeRoot >>".encode("ascii"),
        pdf_bytes,
        count=1,
    )
    return patched_catalog + b"\n%PDFUA-XMP\n" + xmp + b"\n"
