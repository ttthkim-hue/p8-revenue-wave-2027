import importlib.util
import json
import shutil
import sys
from pathlib import Path

def test_probe():
    mods = ["fastapi", "uvicorn", "pydantic", "httpx", "pytest", "pikepdf", "facturx", "lxml", "cryptography", "xmlschema", "fitz", "pypdf"]
    found = {m: bool(importlib.util.find_spec(m)) for m in mods}
    bins = {b: shutil.which(b) for b in ["python", "node", "npm", "npx", "cargo", "rustc", "docker", "verapdf"]}
    Path("env_probe.json").write_text(json.dumps({"python": sys.executable, "mods": found, "bins": bins}, indent=2))
    assert True
