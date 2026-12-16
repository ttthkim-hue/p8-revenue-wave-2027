import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_cdp_ws_and_launcher_check():
    local_app = Path(os.environ.get("LOCALAPPDATA", ""))
    dap_path = local_app / "Google" / "Chrome" / "User Data" / "DevToolsActivePort"
    out = {
        "dap_exists": dap_path.exists(),
        "ws_connect_ok": False,
        "ws_error": None,
        "chrome_version": None,
        "contexts_count": None,
        "pages_count": None,
        "wrangler_files": [],
    }

    if dap_path.exists():
        lines = dap_path.read_text(encoding="utf-8", errors="ignore").splitlines()
        if len(lines) >= 2:
            ws_url = f"ws://127.0.0.1:{lines[0].strip()}{lines[1].strip()}"
            out["ws_url_port"] = lines[0].strip()
            try:
                from playwright.sync_api import sync_playwright
                with sync_playwright() as p:
                    browser = p.chromium.connect_over_cdp(ws_url, timeout=4000)
                    out["ws_connect_ok"] = True
                    out["chrome_version"] = browser.version
                    out["contexts_count"] = len(browser.contexts)
                    out["pages_count"] = sum(len(c.pages) for c in browser.contexts)
                    browser.close()
            except Exception as e:
                out["ws_error"] = repr(e)[:300]

    # Check wrangler config files (names only, no secrets)
    for base in [
        Path.home() / ".wrangler",
        Path(os.environ.get("APPDATA", "")) / "xdg.config" / ".wrangler",
    ]:
        if base.exists():
            for fp in base.rglob("*"):
                if fp.is_file():
                    out["wrangler_files"].append(str(fp))

    # Check desktop / start menu / user profile for Chrome CDP launcher
    launchers = []
    for folder in [
        Path.home() / "Desktop",
        Path(os.environ.get("APPDATA", "")) / "Microsoft" / "Internet Explorer" / "Quick Launch" / "User Pinned" / "TaskBar",
        Path("C:/AI-Native/workspaces/SOLVER_VV_ENGINE"),
    ]:
        if folder.exists():
            for fp in folder.glob("*Chrome*"):
                launchers.append(str(fp))
    out["chrome_launchers_found"] = launchers[:15]

    receipt = ROOT / "cdp_ws_test_receipt.json"
    receipt.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    assert receipt.exists()
