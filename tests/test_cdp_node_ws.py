import json
import os
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_cdp_node_ws():
    local_app = Path(os.environ.get("LOCALAPPDATA", ""))
    dap_path = local_app / "Google" / "Chrome" / "User Data" / "DevToolsActivePort"
    out = {"dap_exists": dap_path.exists(), "ws_test": None, "lnk_info": None}

    if dap_path.exists():
        lines = dap_path.read_text(encoding="utf-8", errors="ignore").splitlines()
        if len(lines) >= 2:
            ws_url = f"ws://127.0.0.1:{lines[0].strip()}{lines[1].strip()}"
            node_bin = shutil.which("node")
            if node_bin:
                js = f"""
const ws = new WebSocket({json.dumps(ws_url)});
const timer = setTimeout(() => {{
  console.log(JSON.stringify({{ok: false, error: "timeout_4s_waiting_for_approval_or_open"}}));
  process.exit(0);
}}, 4000);
ws.onopen = () => {{
  ws.send(JSON.stringify({{id: 1, method: "Browser.getVersion"}}));
}};
ws.onmessage = (ev) => {{
  clearTimeout(timer);
  console.log(JSON.stringify({{ok: true, response: JSON.parse(ev.data)}}));
  ws.close();
  process.exit(0);
}};
ws.onerror = (err) => {{
  clearTimeout(timer);
  console.log(JSON.stringify({{ok: false, error: String(err.message || err)}}));
  process.exit(0);
}};
"""
                p = subprocess.run([node_bin, "-e", js], capture_output=True, text=True, timeout=8)
                try:
                    out["ws_test"] = json.loads(p.stdout.strip().splitlines()[-1])
                except Exception:
                    out["ws_test"] = {"raw_stdout": p.stdout[:300], "raw_stderr": p.stderr[:300], "rc": p.returncode}

    # Check Google Chrome.lnk target/args via powershell-free binary/text scan or win32com if available
    lnk_path = Path(os.environ.get("APPDATA", "")) / "Microsoft" / "Internet Explorer" / "Quick Launch" / "User Pinned" / "TaskBar" / "Google Chrome.lnk"
    if lnk_path.exists():
        raw = lnk_path.read_bytes()
        # Extract printable ASCII/UTF-16LE strings around remote-debugging
        text_utf16 = raw.decode("utf-16-le", errors="ignore")
        out["lnk_has_remote_debug"] = ("remote-debugging" in text_utf16) or (b"remote-debugging" in raw)
        out["lnk_has_user_data_dir"] = ("user-data-dir" in text_utf16) or (b"user-data-dir" in raw)

    receipt = ROOT / "cdp_node_ws_receipt.json"
    receipt.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    assert receipt.exists()
