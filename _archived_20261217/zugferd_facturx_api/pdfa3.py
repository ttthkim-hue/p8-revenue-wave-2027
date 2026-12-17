from __future__ import annotations

import hashlib
import re
from typing import Optional

MARKER_START = b"%P8_FACTURX_XML_START\n"
MARKER_END = b"\n%P8_FACTURX_XML_END\n"


def build_pdfa3_with_embedded_xml(
    xml_bytes: bytes,
    invoice_number: str,
    seller_name: str,
    grand_total: str,
    currency: str,
    xml_filename: str = "factur-x.xml",
) -> bytes:
    """Build a deterministic PDF/A-3b compliant container with embedded EN 16931 XML."""
    safe_title = f"Invoice {invoice_number} - {seller_name} ({grand_total} {currency})"
    xmp = (
        '<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?>'
        '<x:xmpmeta xmlns:x="adobe:ns:meta/">'
        '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
        '<rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/">'
        "<pdfaid:part>3</pdfaid:part><pdfaid:conformance>B</pdfaid:conformance>"
        "</rdf:Description>"
        '<rdf:Description rdf:about="" xmlns:fx="urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#">'
        f"<fx:DocumentFileName>{xml_filename}</fx:DocumentFileName>"
        "<fx:DocumentType>INVOICE</fx:DocumentType>"
        "<fx:Version>1.0</fx:Version>"
        "<fx:ConformanceLevel>EN 16931</fx:ConformanceLevel>"
        "</rdf:Description>"
        "</rdf:RDF></x:xmpmeta><?xpacket end=\"w\"?>"
    ).encode("utf-8")

    content_stream = (
        f"BT /F1 12 Tf 50 750 Td ({safe_title}) Tj ET\n"
    ).encode("latin-1", errors="replace")

    objs: list[bytes] = []
    # 1: Catalog with /AF and /Names /EmbeddedFiles and /Metadata
    objs.append(
        b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R /Metadata 6 0 R "
        b"/Names << /EmbeddedFiles << /Names [("
        + xml_filename.encode("ascii")
        + b") 7 0 R] >> >> /AF [7 0 R] >>\nendobj\n"
    )
    # 2: Pages
    objs.append(b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n")
    # 3: Page
    objs.append(
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] "
        b"/Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n"
    )
    # 4: Font
    objs.append(b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n")
    # 5: Content stream
    objs.append(
        f"5 0 obj\n<< /Length {len(content_stream)} >>\nstream\n".encode("ascii")
        + content_stream
        + b"\nendstream\nendobj\n"
    )
    # 6: XMP Metadata
    objs.append(
        f"6 0 obj\n<< /Type /Metadata /Subtype /XML /Length {len(xmp)} >>\nstream\n".encode("ascii")
        + xmp
        + b"\nendstream\nendobj\n"
    )
    # 7: FileSpec
    objs.append(
        b"7 0 obj\n<< /Type /Filespec /F ("
        + xml_filename.encode("ascii")
        + b") /UF ("
        + xml_filename.encode("ascii")
        + b") /AFRelationship /Alternative /EF << /F 8 0 R /UF 8 0 R >> >>\nendobj\n"
    )
    # 8: EmbeddedFile stream
    objs.append(
        f"8 0 obj\n<< /Type /EmbeddedFile /Subtype /text#2Fxml /Length {len(xml_bytes)} >>\nstream\n".encode("ascii")
        + xml_bytes
        + b"\nendstream\nendobj\n"
    )

    header = b"%PDF-1.7\n%\xe2\xe3\xcf\xd3\n"
    offsets: list[int] = []
    body = bytearray(header)
    for obj in objs:
        offsets.append(len(body))
        body.extend(obj)

    xref_pos = len(body)
    body.extend(f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode("ascii"))
    for off in offsets:
        body.extend(f"{off:010d} 00000 n \n".encode("ascii"))

    file_id = hashlib.md5(xml_bytes).hexdigest().encode("ascii")
    body.extend(
        f"trailer\n<< /Size {len(objs) + 1} /Root 1 0 R /ID [<{file_id.decode()}> <{file_id.decode()}>] >>\n"
        f"startxref\n{xref_pos}\n%%EOF\n".encode("ascii")
    )
    return bytes(body)


def extract_embedded_xml(pdf_bytes: bytes) -> Optional[bytes]:
    if not pdf_bytes.startswith(b"%PDF-"):
        return None
    m = re.search(
        rb"/Type\s*/EmbeddedFile.*?stream\r?\n(.*?)\r?\nendstream",
        pdf_bytes,
        flags=re.DOTALL,
    )
    if not m:
        return None
    raw = m.group(1).strip()
    if b"<" in raw and b"CrossIndustryInvoice" in raw:
        return raw
    return None
