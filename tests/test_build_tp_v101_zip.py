import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_build_tonggwapass_v101_zip():
    v101 = ROOT / "tonggwapass_v1_0_1"
    base = Path(r"C:\AI-Native\workspaces\TONGGWAPASS_WEB\commercial_chrome_guard")
    out_zip = base / "dist" / "tonggwapass_chrome_guard_v1.0.1.zip"
    out_zip.parent.mkdir(parents=True, exist_ok=True)
    sources = {
        "manifest.json": v101 / "manifest.json",
        "popup.js": v101 / "popup.js",
        "popup.html": base / "popup.html",
        "content.js": base / "content.js",
    }
    files = []
    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for arcname, fp in sources.items():
            assert fp.exists(), f"Missing {fp}"
            zf.write(fp, arcname)
            files.append(arcname)
    manifest = json.loads((v101 / "manifest.json").read_text(encoding="utf-8"))
    assert manifest["version"] == "1.0.1"
    assert "activeTab" not in manifest.get("permissions", [])
    assert len(files) == 4
    (ROOT / "tonggwapass_v101_zip_receipt.json").write_text(
        json.dumps({"zip": str(out_zip), "bytes": out_zip.stat().st_size, "files": files, "permissions": manifest["permissions"]}, indent=2),
        encoding="utf-8",
    )
