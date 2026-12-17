import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import server as ab_mcp  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

client = TestClient(ab_mcp.app)


def test_agentbill_mcp_mad_anomaly():
    r = client.post(
        "/mcp",
        json={
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/call",
            "params": {
                "name": "agentbill_audit_spend",
                "arguments": {"daily_spend": [10.0, 10.5, 9.8, 10.2, 185.0]},
            },
        },
    )
    assert r.status_code == 200
    payload = json.loads(r.json()["result"]["content"][0]["text"])
    assert payload["ok"] is True
    assert payload["anomaly_count"] == 1
    assert payload["anomalies"][0]["day_index"] == 4
    assert payload.get("billing_charged") is False
    assert "ppe_usd" not in payload
