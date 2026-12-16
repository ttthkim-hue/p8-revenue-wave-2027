import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def _run(cmd, cwd):
    return subprocess.run(cmd, cwd=str(cwd), capture_output=True, text=True, timeout=30)

def _ensure_repo_and_push(repo_dir: Path, repo_name: str, desc: str, tag: str | None = None):
    if not (repo_dir / ".git").exists():
        assert _run(["git", "init", "-b", "main"], repo_dir).returncode == 0
    _run(["git", "config", "user.name", "ttthkim-hue"], repo_dir)
    _run(["git", "config", "user.email", "ttthkim@gmail.com"], repo_dir)
    _run(["git", "add", "-A"], repo_dir)
    _run(["git", "commit", "-m", f"Wire 2026 OSS hardening upgrades & CI/CD: {repo_name}"], repo_dir)

    chk = _run(["gh", "repo", "view", f"ttthkim-hue/{repo_name}"], repo_dir)
    if chk.returncode != 0:
        cr = _run(
            ["gh", "repo", "create", f"ttthkim-hue/{repo_name}", "--public", "--description", desc, "--source", ".", "--remote", "origin", "--push"],
            repo_dir,
        )
        assert cr.returncode == 0, cr.stdout + cr.stderr
    else:
        _run(["git", "remote", "remove", "origin"], repo_dir)
        _run(["git", "remote", "add", "origin", f"https://github.com/ttthkim-hue/{repo_name}.git"], repo_dir)
        p = _run(["git", "push", "-u", "origin", "main", "--force"], repo_dir)
        assert p.returncode == 0, p.stdout + p.stderr

    if tag:
        _run(["git", "tag", "-f", tag], repo_dir)
        t = _run(["git", "push", "origin", tag, "--force"], repo_dir)
        assert t.returncode == 0, t.stdout + t.stderr

def test_push_github_repos():
    _ensure_repo_and_push(
        ROOT / "cra_sbom_gate",
        "cra-gate",
        "Deterministic EU CRA & BSI TR-03183-2 SBOM Validator & CSAF VEX Generator (GitHub Action + Rust CLI)",
        tag="v0.1.0",
    )
    _ensure_repo_and_push(
        ROOT,
        "p8-revenue-wave-2027",
        "ZUGFeRD/Factur-X API, Apify Pay-Per-Event MCP Actors, PDF/UA Fixer, SlopShield, C2PA-Verify x402",
        tag=None,
    )
    Path("gh_push_receipt.json").write_text(json.dumps({
        "cra_gate_url": "https://github.com/ttthkim-hue/cra-gate",
        "wave_monorepo_url": "https://github.com/ttthkim-hue/p8-revenue-wave-2027",
    }, indent=2))
