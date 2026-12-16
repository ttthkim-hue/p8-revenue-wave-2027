from __future__ import annotations

import hashlib
import hmac
import os
import sqlite3
import threading
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

PRODUCT_PREFIX_MAP: dict[str, tuple[str, str]] = {
    "pro_01m9ytzmwd2amqwp5z2742cm8r": ("zugferd", "ZF-PRO-"),
    "pro_01m9yv010cyfdn513ywq8z8gps": ("pdfua", "UA-PRO-"),
    "tonggwapass_pro": ("tonggwapass", "TP-PRO-"),
    "meshforge_pro": ("meshforge", "MF-PRO-"),
}

_LOCK = threading.Lock()


def _db_path() -> Path:
    custom = os.getenv("P8_LICENSE_DB_PATH", "").strip()
    if custom:
        return Path(custom)
    return Path(__file__).resolve().parent / "licenses.sqlite3"


def _connect() -> sqlite3.Connection:
    path = _db_path()
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path), check_same_thread=False)
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS licenses (
            license_key TEXT PRIMARY KEY,
            subscription_id TEXT NOT NULL,
            product_code TEXT NOT NULL,
            status TEXT NOT NULL,
            event_type TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
        """
    )
    conn.commit()
    return conn


def resolve_product_from_payload(payload: dict[str, Any]) -> tuple[str, str]:
    data = payload.get("data") or {}
    for item in data.get("items") or []:
        pid = (item.get("price") or {}).get("product_id") or (item.get("product") or {}).get("id")
        if pid in PRODUCT_PREFIX_MAP:
            return PRODUCT_PREFIX_MAP[pid]
    custom_code = (data.get("custom_data") or {}).get("product_code")
    if custom_code:
        for code, prefix in PRODUCT_PREFIX_MAP.values():
            if code == custom_code:
                return code, prefix
    return PRODUCT_PREFIX_MAP["pro_01m9ytzmwd2amqwp5z2742cm8r"]


def derive_license_key(prefix: str, subscription_id: str, signing_secret: str) -> str:
    digest = hmac.new(
        (signing_secret or "p8_default_key_salt").encode("utf-8"),
        f"{prefix}:{subscription_id}".encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()[:24].upper()
    return f"{prefix}{digest[:6]}-{digest[6:12]}-{digest[12:18]}"


def upsert_license_from_paddle(payload: dict[str, Any], signing_secret: str) -> dict[str, Any]:
    event_type = str(payload.get("event_type") or "unknown")
    data = payload.get("data") or {}
    sub_id = str(data.get("subscription_id") or data.get("id") or "sub_unknown")
    product_code, prefix = resolve_product_from_payload(payload)
    license_key = derive_license_key(prefix, sub_id, signing_secret)

    inactive = {"subscription.canceled", "subscription.paused", "subscription.past_due"}
    status = event_type.split(".")[1] if event_type in inactive else "active"
    updated_at = datetime.now(timezone.utc).isoformat()

    with _LOCK:
        conn = _connect()
        try:
            conn.execute(
                """
                INSERT INTO licenses (license_key, subscription_id, product_code, status, event_type, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT(license_key) DO UPDATE SET
                    status=excluded.status,
                    event_type=excluded.event_type,
                    updated_at=excluded.updated_at
                """,
                (license_key, sub_id, product_code, status, event_type, updated_at),
            )
            conn.commit()
        finally:
            conn.close()

    return {
        "license_key": license_key,
        "subscription_id": sub_id,
        "product_code": product_code,
        "status": status,
        "event_type": event_type,
        "updated_at": updated_at,
    }


def check_license_key(license_key: str, expected_product: str | None = None) -> dict[str, Any]:
    if not license_key:
        return {"valid": False, "status": "missing"}
    with _LOCK:
        conn = _connect()
        try:
            row = conn.execute(
                "SELECT license_key, subscription_id, product_code, status, updated_at FROM licenses WHERE license_key = ?",
                (license_key.strip(),),
            ).fetchone()
        finally:
            conn.close()
    if not row:
        return {"valid": False, "status": "not_found"}
    _, sub_id, prod_code, status, updated_at = row
    if expected_product and prod_code != expected_product:
        return {"valid": False, "status": "product_mismatch", "product_code": prod_code}
    return {
        "valid": status == "active",
        "status": status,
        "product_code": prod_code,
        "subscription_id": sub_id,
        "updated_at": updated_at,
    }
