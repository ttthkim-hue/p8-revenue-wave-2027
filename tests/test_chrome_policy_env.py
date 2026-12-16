import json
import os
import winreg
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _read_reg_tree(hive, subkey):
    res = {}
    try:
        with winreg.OpenKey(hive, subkey) as k:
            i = 0
            while True:
                try:
                    name, val, _ = winreg.EnumValue(k, i)
                    res[name] = val
                    i += 1
                except OSError:
                    break
    except OSError:
        return None
    return res


def test_chrome_policy_and_env_probe():
    out = {
        "chrome_version": None,
        "chrome_policies_hkcu": _read_reg_tree(winreg.HKEY_CURRENT_USER, r"Software\Policies\Google\Chrome"),
        "chrome_policies_hklm": _read_reg_tree(winreg.HKEY_LOCAL_MACHINE, r"Software\Policies\Google\Chrome"),
        "launchers": [],
        "env_tokens_present": {},
    }

    local_state = Path(os.environ.get("LOCALAPPDATA", "")) / "Google" / "Chrome" / "User Data" / "Local State"
    if local_state.exists():
        try:
            data = json.loads(local_state.read_text(encoding="utf-8", errors="ignore"))
            out["chrome_version"] = data.get("browser", {}).get("last_version") or data.get("stats", {}).get("version")
        except Exception:
            pass

    search_dirs = [
        Path.home() / "Desktop",
        Path(os.environ.get("APPDATA", "")) / "Microsoft" / "Windows" / "Start Menu" / "Programs",
        Path("C:/AI-Native"),
        Path("C:/AI-Native/scripts"),
    ]
    for d in search_dirs:
        if d.exists():
            for fp in d.glob("*"):
                if fp.is_file() and any(k in fp.name.lower() for k in ("chrome", "cdp", "debug")):
                    out["launchers"].append(str(fp))

    for k in ("CLOUDFLARE_API_TOKEN", "CF_API_TOKEN", "APIFY_TOKEN", "PYPI_API_TOKEN", "TWINE_PASSWORD", "NPM_TOKEN", "PADDLE_API_KEY"):
        out["env_tokens_present"][k] = bool(os.environ.get(k))

    receipt = ROOT / "chrome_policy_env_receipt.json"
    receipt.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    assert receipt.exists()
