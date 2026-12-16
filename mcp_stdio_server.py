#!/usr/bin/env python3
"""Zero-dependency stdio JSON-RPC 2.0 MCP Server for AgentBill Guard & EU Compliance Suite.

Supports Glama container introspection and standard MCP clients (Claude Desktop, Cursor, VS Code).
"""
from __future__ import annotations

import json
import statistics
import sys
from typing import Any


def mad_anomaly_audit(daily_spend: list[float], threshold_z: float = 3.5) -> dict[str, Any]:
    if not daily_spend:
        return {"ok": False, "error": "EMPTY_SERIES"}
    med = statistics.median(daily_spend)
    deviations = [abs(x - med) for x in daily_spend]
    mad = statistics.median(deviations) or 1e-6
    anomalies = []
    for idx, val in enumerate(daily_spend):
        mod_z = 0.6745 * (val - med) / mad
        if mod_z > threshold_z:
            anomalies.append({"day_index": idx, "spend_usd": val, "modified_z": round(mod_z, 2)})
    return {
        "ok": True,
        "median_usd": round(med, 4),
        "mad_usd": round(mad, 4),
        "anomaly_count": len(anomalies),
        "anomalies": anomalies,
        "recommended_daily_cap_usd": round(med * 2.0, 2),
    }


def validate_en16931_invoice(payload: dict[str, Any]) -> dict[str, Any]:
    issues = []
    if not str(payload.get("bt10_buyer_ref", "")).strip():
        issues.append("BR-DE-15: Missing Buyer Reference (BT-10 / Leitweg-ID)")
    if not str(payload.get("seller_vat_id", "")).strip():
        issues.append("BR-DE-16: Missing Seller VAT/Tax ID (BT-31/BT-32)")
    net = float(payload.get("net", 0))
    vat = float(payload.get("vat", 0))
    gross = float(payload.get("gross", 0))
    if abs((net + vat) - gross) > 0.01:
        issues.append(f"BR-CO-15: Grand total ({gross:.2f}) != net + vat ({net + vat:.2f})")
    return {"ok": len(issues) == 0, "issues_count": len(issues), "issues": issues}


def audit_pdfua_metadata(payload: dict[str, Any]) -> dict[str, Any]:
    issues = []
    if payload.get("mark_info_marked") is not True:
        issues.append("Matterhorn 01-005: Catalog MarkInfo /Marked must be true")
    if payload.get("struct_tree_root") is not True:
        issues.append("Matterhorn 01-001: Missing StructTreeRoot")
    if not str(payload.get("lang", "")).strip():
        issues.append("Matterhorn 11-001: Missing document /Lang")
    if not str(payload.get("dc_title", "")).strip():
        issues.append("Matterhorn 06-002: Missing XMP dc:title")
    return {"ok": len(issues) == 0, "issues_count": len(issues), "issues": issues}


def validate_eu_cra_sbom(payload: dict[str, Any]) -> dict[str, Any]:
    issues = []
    if payload.get("bomFormat") not in ("CycloneDX", "SPDX"):
        issues.append("CRA Annex I: bomFormat must be CycloneDX or SPDX")
    comps = payload.get("components") or []
    if not isinstance(comps, list) or len(comps) == 0:
        issues.append("EU CRA: At least one SBOM component is required")
    return {"ok": len(issues) == 0, "issues_count": len(issues), "issues": issues}


TOOLS = [
    {
        "name": "agentbill_audit_spend",
        "description": "Detect AI API spend spikes using Modified Z-Score (MAD) anomaly detection.",
        "inputSchema": {
            "type": "object",
            "required": ["daily_spend"],
            "properties": {
                "daily_spend": {"type": "array", "items": {"type": "number"}},
                "threshold_z": {"type": "number", "default": 3.5},
            },
        },
    },
    {
        "name": "validate_en16931_invoice",
        "description": "Deterministic EN 16931 / ZUGFeRD 2.3 / Factur-X invoice rule validator.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "bt10_buyer_ref": {"type": "string"},
                "seller_vat_id": {"type": "string"},
                "net": {"type": "number"},
                "vat": {"type": "number"},
                "gross": {"type": "number"},
            },
        },
    },
    {
        "name": "audit_pdfua_metadata",
        "description": "Deterministic EAA PDF/UA-1 Matterhorn metadata preflight auditor.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "mark_info_marked": {"type": "boolean"},
                "struct_tree_root": {"type": "boolean"},
                "lang": {"type": "string"},
                "dc_title": {"type": "string"},
            },
        },
    },
    {
        "name": "validate_eu_cra_sbom",
        "description": "Deterministic EU Cyber Resilience Act (CRA) CycloneDX/SPDX SBOM validator.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "bomFormat": {"type": "string"},
                "components": {"type": "array", "items": {"type": "object"}},
            },
        },
    },
]


def handle_request(req: dict[str, Any]) -> dict[str, Any] | None:
    method = req.get("method", "")
    req_id = req.get("id")
    params = req.get("params") or {}

    if method == "notifications/initialized":
        return None
    if method == "ping":
        return {"jsonrpc": "2.0", "id": req_id, "result": {}}
    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": params.get("protocolVersion", "2024-11-05"),
                "serverInfo": {"name": "agentbill-guard-eu-compliance-mcp", "version": "1.0.0"},
                "capabilities": {"tools": {}},
            },
        }
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        name = params.get("name", "")
        args = params.get("arguments") or {}
        if name == "agentbill_audit_spend":
            res = mad_anomaly_audit(args.get("daily_spend", []), float(args.get("threshold_z", 3.5)))
        elif name == "validate_en16931_invoice":
            res = validate_en16931_invoice(args)
        elif name == "audit_pdfua_metadata":
            res = audit_pdfua_metadata(args)
        elif name == "validate_eu_cra_sbom":
            res = validate_eu_cra_sbom(args)
        else:
            return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Unknown tool: {name}"}}
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {"content": [{"type": "text", "text": json.dumps(res)}], "isError": not res.get("ok", False)},
        }
    if req_id is None:
        return None
    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Unsupported method: {method}"}}


def main() -> None:
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = json.loads(line)
        except json.JSONDecodeError:
            continue
        resp = handle_request(req)
        if resp is not None:
            sys.stdout.write(json.dumps(resp) + "\n")
            sys.stdout.flush()


if __name__ == "__main__":
    main()
