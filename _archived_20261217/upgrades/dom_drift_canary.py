"""Zero-cost ($0 API) DOM-Drift Canary & Self-Healing Selector Resolver."""
from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass


@dataclass(frozen=True)
class DriftResolution:
    healed: bool
    matched_selector: str | None
    confidence: float
    dom_fingerprint: str


def compute_dom_fingerprint(html: str) -> str:
    """Extract tag-skeleton fingerprint ignoring text & volatile hashes."""
    tags = re.findall(r"</?([a-zA-Z0-9-]+)", html)
    skeleton = ">".join(tags[:200])
    return hashlib.sha256(skeleton.encode("utf-8")).hexdigest()[:16]


def resolve_selector_with_fallback(
    html: str,
    primary_token: str,
    fallback_tokens: list[str],
) -> DriftResolution:
    """Detect DOM drift on primary selector token and self-heal via ranked fallback tokens."""
    fp = compute_dom_fingerprint(html)
    if primary_token in html:
        return DriftResolution(healed=False, matched_selector=primary_token, confidence=1.0, dom_fingerprint=fp)
    for idx, fb in enumerate(fallback_tokens):
        if fb in html:
            conf = max(0.5, round(0.95 - idx * 0.1, 2))
            return DriftResolution(healed=True, matched_selector=fb, confidence=conf, dom_fingerprint=fp)
    return DriftResolution(healed=False, matched_selector=None, confidence=0.0, dom_fingerprint=fp)
