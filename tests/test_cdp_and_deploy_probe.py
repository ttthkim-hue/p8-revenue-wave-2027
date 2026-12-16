import json
import os
import shutil
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _http_get(url: str):
    try:
        with urllib.request.urlopen(url, timeout=2) as r:
            return {"ok": True, "status": r.status, "body": json.loads(r.read().decode("utf-8"))}
    except Exception as e:
        return {"ok": False, "error": repr(e)}


def _probe_cmd(cmd):
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=12)
        return {"rc": p.returncode, "out": (p.stdout + p.stderr).strip()[:500]}
    except Exception as e:
        return {"rc": -1, "out": repr(e)[:200]}


def test_cdp_and_deploy_probe():
    out = {
        "http_json_version": _http_get("http://127.0.0.1:9222/json/version"),
        "http_json_list": _http_get("http://127.0.0.1:9222/json/list"),
        "devtools_active_port": {},
        "chrome_processes": [],
        "cli_auth": {},
    }

    if out["http_json_list"].get("ok"):
        targets = out["http_json_list"]["body"]
        out["http_json_list"] = {
            "ok": True,
            "count": len(targets),
            "sample_urls": [t.get("url", "")[:80] for t in targets[:8]],
        }

    local_app = Path(os.environ.get("LOCALAPPDATA", ""))
    for name, p in [
        ("default_user_data", local_app / "Google" / "Chrome" / "User Data" / "DevToolsActivePort"),
        ("cdp_profile", local_app / "Google" / "Chrome" / "CDP_Profile" / "DevToolsActivePort"),
    ]:
        if p.exists():
            lines = p.read_text(encoding="utf-8", errors="ignore").splitlines()
            out["devtools_active_port"][name] = {"exists": True, "port": lines[0] if lines else None, "ws_path": lines[1] if len(lines) > 1 else None}
        else:
            out["devtools_active_port"][name] = {"exists": False}

    try:
        import psutil
        for proc in psutil.process_iter(["pid", "name", "cmdline"]):
            if (proc.info.get("name") or "").lower() == "chrome.exe":
                cmd = proc.info.get("cmdline") or []
                if "--type=" not in " ".join(cmd):
                    out["chrome_processes"].append({"pid": proc.info["pid"], "cmdline": " ".join(cmd)[:400]})
    except Exception as e:
        out["chrome_processes_err"] = repr(e)

    # Check npx.CMD / npm.CMD / wrangler / twine
    npx_bin = shutil.which("npx.CMD") or shutil.which("npx")
    npm_bin = shutil.which("npm.CMD") or shutil.which("npm")
    if npx_bin:
        out["cli_auth"]["wrangler_whoami"] = _probe_cmd([npx_bin, "--no-install", "wrangler", "whoami"])
    if npm_bin:
        out["cli_auth"]["npm_whoami"] = _probe_cmd([npm_bin, "whoami"])

    user_home = Path.home()
    out["credential_files"] = {
        "wrangler_config": (user_home / ".wrangler").exists() or (Path(os.environ.get("APPDATA", "")) / "xdg.config" / ".wrangler").exists(),
        "apify_auth": (user_home / ".apify").exists(),
        "pypirc": (user_home / ".pypirc").exists(),
        "npmrc": (user_home / ".npmrc").exists(),
    }

    receipt = ROOT / "cdp_and_deploy_probe.json"
    receipt.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    assert receipt.exists()
