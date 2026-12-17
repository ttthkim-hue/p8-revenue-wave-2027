#!/usr/bin/env python3
"""Minimal zero-dependency stdio JSON-RPC 2.0 MCP Server for AgentBill MAD spend anomaly detection.

For the full 4-tool local CLI/MCP/web suite (billing CSV/JSON/PDF parsers, dispute evidence PDFs,
client agency invoices, and guardrail code generators), see https://github.com/ttthkim-hue/agentbill.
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
    }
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
                "serverInfo": {"name": "agentbill-mad-audit-mcp", "version": "1.1.0"},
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
