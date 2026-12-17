#!/usr/bin/env python3
"""P8 Enterprise Revenue Ops — Founder GTM Engine (wired to coreyhaines31/marketingskills)."""
import json, os, re, urllib.request

SKILLS_ROOT = r"C:\AI-Native\tools\marketingskills\skills"
ACTIVE_SKILLS = ["cro", "seo-audit", "programmatic-seo", "launch", "directory-submissions", "free-tools", "copywriting", "offers", "pricing-strategy"]

def audit_live():
    res = {"skills_loaded": [s for s in ACTIVE_SKILLS if os.path.exists(os.path.join(SKILLS_ROOT, s, "SKILL.md"))]}
    for u in [
        "https://meshforge-wasm-pseo.pages.dev/",
        "https://meshforge-wasm-pseo.pages.dev/zugferd-facturx.html",
        "https://meshforge-wasm-pseo.pages.dev/pdfua-accessibility.html",
        "https://meshforge-wasm-pseo.pages.dev/eu-cra-sbom-action.html",
        "https://meshforge-wasm-pseo.pages.dev/errors/matterhorn-01-001-untagged-real-content.html",
    ]:
        req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=10) as r:
            html = r.read().decode("utf-8", "ignore")
            res[u] = {
                "status": r.status,
                "has_canonical": bool(re.search(r'<link[^>]+rel=["\']canonical["\']', html)),
                "has_jsonld": "application/ld+json" in html,
                "has_paddle": ("Paddle" in html or "paddle" in html),
            }
    return res

if __name__ == "__main__":
    print(json.dumps(audit_live(), indent=2))
