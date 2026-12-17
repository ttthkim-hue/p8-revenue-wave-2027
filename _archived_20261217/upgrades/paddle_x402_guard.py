"""Hardened Paddle Billing HMAC-SHA256 (multi-h1 rotation + replay window) & Apify PPE Pre-Charge Guard."""
from __future__ import annotations

import hashlib
import hmac
import time
from dataclasses import dataclass
from typing import Any, Callable


@dataclass(frozen=True)
class PaddleVerifyResult:
    valid: bool
    reason: str
    timestamp: int | None = None


def verify_paddle_signature_v2(
    raw_body: bytes,
    paddle_signature: str | None,
    secret: str,
    *,
    tolerance_sec: int = 5,
    now_ts: int | None = None,
) -> PaddleVerifyResult:
    """Verify Paddle Billing webhook signature with secret-rotation (multi-h1) & replay-window check."""
    if not paddle_signature or not secret:
        return PaddleVerifyResult(valid=False, reason="MISSING_HEADER_OR_SECRET")

    ts_str: str | None = None
    h1_sigs: list[str] = []
    for part in paddle_signature.split(";"):
        part = part.strip()
        if part.startswith("ts="):
            ts_str = part[3:]
        elif part.startswith("h1="):
            h1_sigs.append(part[3:])

    if not ts_str or not h1_sigs:
        return PaddleVerifyResult(valid=False, reason="MALFORMED_SIGNATURE_HEADER")

    try:
        ts_val = int(ts_str)
    except ValueError:
        return PaddleVerifyResult(valid=False, reason="INVALID_TIMESTAMP")

    current = int(time.time()) if now_ts is None else int(now_ts)
    if tolerance_sec >= 0 and abs(current - ts_val) > tolerance_sec:
        return PaddleVerifyResult(valid=False, reason="REPLAY_WINDOW_EXCEEDED", timestamp=ts_val)

    signed_payload = f"{ts_str}:".encode("utf-8") + raw_body
    expected = hmac.new(secret.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()

    for sig in h1_sigs:
        if hmac.compare_digest(sig, expected):
            return PaddleVerifyResult(valid=True, reason="VERIFIED", timestamp=ts_val)

    return PaddleVerifyResult(valid=False, reason="SIGNATURE_MISMATCH", timestamp=ts_val)


def apify_ppe_precharge_guard(
    args: dict[str, Any],
    required_fields: list[str],
    charge_fn: Callable[[str, int], dict[str, Any]],
    event_name: str,
    count: int = 1,
) -> dict[str, Any]:
    """Validate inputs BEFORE invoking Actor.charge() so invalid calls bill $0.00."""
    missing = [f for f in required_fields if f not in args or args[f] in (None, "")]
    if missing:
        return {"ok": False, "isError": True, "billed_usd": 0.0, "error": f"MISSING_FIELDS:{','.join(missing)}"}
    charge_res = charge_fn(event_name, count)
    if charge_res.get("eventChargeLimitReached"):
        return {"ok": False, "isError": True, "billed_usd": 0.0, "error": "PPE_CHARGE_LIMIT_REACHED"}
    return {"ok": True, "isError": False, "charge_result": charge_res}
