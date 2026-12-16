from __future__ import annotations

import hashlib
import hmac
import os
from fastapi import Header, HTTPException, status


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

    if x_api_key and x_api_key in expected_keys:
        return "api_key"

    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing or invalid API key")


def verify_paddle_signature(raw_body: bytes, paddle_signature: str | None, secret: str) -> bool:
    if not paddle_signature or not secret:
        return False
    parts = dict(item.split("=", 1) for item in paddle_signature.split(";") if "=" in item)
    ts = parts.get("ts")
    h1 = parts.get("h1")
    if not ts or not h1:
        return False
    signed_payload = f"{ts}:".encode("utf-8") + raw_body
    digest = hmac.new(secret.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(digest, h1)
