from __future__ import annotations

import hmac
import os
from fastapi import Header, HTTPException, status

from upgrades.paddle_x402_guard import verify_paddle_signature_v2
from .license_store import check_license_key


def verify_api_access(
    x_api_key: str | None = Header(default=None),
    x_rapidapi_proxy_secret: str | None = Header(default=None),
) -> str:
    expected_rapid = os.getenv("RAPIDAPI_PROXY_SECRET", "")
    expected_keys = {k.strip() for k in os.getenv("ZUGFERD_API_KEYS", "sandbox_dev_key").split(",") if k.strip()}

    if expected_rapid and x_rapidapi_proxy_secret:
        if hmac.compare_digest(x_rapidapi_proxy_secret, expected_rapid):
            return "rapidapi"
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid RapidAPI proxy secret")

    if x_api_key:
        if x_api_key in expected_keys:
            return "api_key"
        dyn = check_license_key(x_api_key)
        if dyn.get("valid"):
            return f"paddle_license:{dyn.get('product_code')}"

    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing or invalid API key")


def verify_paddle_signature(
    raw_body: bytes,
    paddle_signature: str | None,
    secret: str,
    *,
    tolerance_sec: int = 300,
    now_ts: int | None = None,
) -> bool:
    res = verify_paddle_signature_v2(
        raw_body,
        paddle_signature,
        secret,
        tolerance_sec=tolerance_sec,
        now_ts=now_ts,
    )
    return res.valid
