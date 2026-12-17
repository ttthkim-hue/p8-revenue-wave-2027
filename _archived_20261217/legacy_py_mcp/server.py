"""AgentBill MAD Anomaly Detection Streamable HTTP MCP Server (Free utility, no PPE billing charged).

Provides Modified Z-Score (MAD) anomaly detection on USD daily spend series.
For the full 4-tool MIT CLI/MCP/web suite, see https://github.com/ttthkim-hue/agentbill.
"""
from __future__ import annotations

import json
import statistics
from typing import Any

from fastapi import FastAPI, Request

app = FastAPI(title="AgentBill MAD Audit MCP Server", version="1.1.0")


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
        "billing_charged": False,
    }


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "transport": "streamable-http-mcp"}


@app.post("/mcp")
async def mcp_handler(request: Request) -> dict[str, Any]:
    body = await request.json()
    req_id = body.get("id")
    method = body.get("method", "")
    params = body.get("params") or {}

    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": "2025-06-18",
                "serverInfo": {"name": "agentbill-mad-audit-mcp", "version": "1.1.0"},
                "capabilities": {"tools": {}},
            },
        }
    if method == "tools/list":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "tools": [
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
            },
        }
    if method == "tools/call":
        if params.get("name") != "agentbill_audit_spend":
            return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": "Unknown tool"}}
        args = params.get("arguments") or {}
        res = mad_anomaly_audit(args.get("daily_spend", []), float(args.get("threshold_z", 3.5)))
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {"content": [{"type": "text", "text": json.dumps(res)}], "isError": not res.get("ok", False)},
        }
    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": "Unsupported method"}}
