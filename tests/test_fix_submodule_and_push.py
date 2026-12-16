import subprocess
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]


def test_remove_broken_gitlink_and_push():
    subprocess.run(["git", "pull", "--rebase", "origin", "main"], cwd=REPO, check=True)
    st = subprocess.run(["git", "ls-files", "--stage"], cwd=REPO, capture_output=True, text=True, check=True)
    gitlinks = [line.split()[-1] for line in st.stdout.splitlines() if line.startswith("160000 ")]
    if gitlinks:
        for gl in gitlinks:
            subprocess.run(["git", "rm", "--cached", gl], cwd=REPO, check=True)
        subprocess.run(["git", "commit", "-m", "Remove broken gitlink for Cloudflare Pages deploy"], cwd=REPO, check=True)
    push = subprocess.run(["git", "push", "origin", "main"], cwd=REPO, capture_output=True, text=True, check=True)
    assert push.returncode == 0
    st2 = subprocess.run(["git", "ls-files", "--stage"], cwd=REPO, capture_output=True, text=True, check=True)
    assert not any(line.startswith("160000 ") for line in st2.stdout.splitlines())
