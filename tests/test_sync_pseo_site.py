import shutil
import subprocess
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
PROD = REPO.parent


def test_sync_pseo_site_and_push():
    src_site = PROD / "meshforge_wasm_pseo" / "site"
    dst_site = REPO / "meshforge-wasm-pseo" / "site"
    assert src_site.exists(), f"Missing {src_site}"
    dst_site.parent.mkdir(parents=True, exist_ok=True)
    if dst_site.exists():
        shutil.rmtree(dst_site)
    shutil.copytree(src_site, dst_site)
    wasm_src = PROD / "meshforge_wasm_pseo" / "target" / "wasm32-unknown-unknown" / "release" / "meshforge_wasm.wasm"
    if wasm_src.exists():
        shutil.copy2(wasm_src, dst_site / "meshforge_wasm.wasm")
    assert (dst_site / "index.html").exists()
    subprocess.run(["git", "add", "meshforge-wasm-pseo/site"], cwd=REPO, check=True)
    st = subprocess.run(["git", "status", "--porcelain"], cwd=REPO, capture_output=True, text=True, check=True)
    if "meshforge-wasm-pseo" in st.stdout:
        subprocess.run(["git", "commit", "-m", "Add meshforge-wasm-pseo/site for Cloudflare Pages"], cwd=REPO, check=True)
        subprocess.run(["git", "push", "origin", "main"], cwd=REPO, check=True)
