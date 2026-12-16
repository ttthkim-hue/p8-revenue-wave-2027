import json
import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "meshforge-wasm-pseo" / "site"


def _run(cmd, timeout=30):
    return subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True, timeout=timeout)


def test_deploy_pseo_funnel_and_e2e():
    required = [
        "index.html",
        "zugferd-facturx.html",
        "pdfua-accessibility.html",
        "eu-cra-sbom-action.html",
        "sitemap.xml",
        "robots.txt",
        "llms.txt",
    ]
    for name in required:
        fp = SITE / name
        assert fp.exists() and fp.stat().st_size > 50, f"Missing/empty {fp}"

    # 1. Run core E2E Python tests
    py_res = _run([
        "pytest", "-q",
        "zugferd_facturx_api/tests/test_zugferd_api.py",
        "pdfua_fix/tests/test_pdfua.py",
        "tests/test_revenue_e2e_pipeline.py",
        "apify_mcp_actors/tests/test_apify_actors.py",
    ], timeout=30)
    assert py_res.returncode == 0, py_res.stdout + py_res.stderr

    # 2. Run Node worker tests
    node_bin = shutil.which("node") or "node"
    node_res = _run([node_bin, "--test", "paddle_license_worker/test_license_worker.mjs"], timeout=20)
    assert node_res.returncode == 0, node_res.stdout + node_res.stderr

    # 3. Git add clean deliverable files, commit, and push to origin/main
    stage_files = [
        "meshforge-wasm-pseo/site/index.html",
        "meshforge-wasm-pseo/site/zugferd-facturx.html",
        "meshforge-wasm-pseo/site/pdfua-accessibility.html",
        "meshforge-wasm-pseo/site/eu-cra-sbom-action.html",
        "meshforge-wasm-pseo/site/sitemap.xml",
        "meshforge-wasm-pseo/site/robots.txt",
        "meshforge-wasm-pseo/site/llms.txt",
        "README.md",
        ".github/FUNDING.yml",
    ]
    _run(["git", "add", "--"] + stage_files)
    c = _run(["git", "commit", "-m", "feat(pseo): launch interactive EN16931, PDF/UA, EU CRA validators & funding"])
    _run(["git", "pull", "--rebase", "origin", "main"])
    p = _run(["git", "push", "origin", "main"])
    head = _run(["git", "rev-parse", "--short", "HEAD"]).stdout.strip()

    receipt = {
        "e2e_python_rc": py_res.returncode,
        "e2e_python_summary": py_res.stdout.strip().splitlines()[-1] if py_res.stdout.strip() else "",
        "node_worker_rc": node_res.returncode,
        "commit_rc": c.returncode,
        "push_rc": p.returncode,
        "pushed": p.returncode == 0,
        "head": head,
        "push_msg": (p.stdout + p.stderr).strip()[:300],
    }
    (ROOT / "pseo_deploy_receipt.json").write_text(json.dumps(receipt, indent=2), encoding="utf-8")
    assert receipt["pushed"], receipt
