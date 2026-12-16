import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))

from pdfua_fix.remediate import audit_pdfua, patch_pdfua_minimal

def test_pdfua_audit_and_patch():
    raw_pdf = b"%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n%%EOF\n"
    before = audit_pdfua(raw_pdf)
    assert before.compliant is False
    assert len(before.missing_rules) == 5

    fixed = patch_pdfua_minimal(raw_pdf, lang="de-DE", title="Rechnung 2026")
    after = audit_pdfua(fixed)
    assert after.compliant is True
    assert after.missing_rules == []
