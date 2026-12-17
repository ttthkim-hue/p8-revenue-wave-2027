# AgentBill MAD Anomaly Audit MCP

Minimal Streamable HTTP MCP server for deterministic Modified Z-Score (MAD) anomaly detection on USD daily spend series.

> Note: This lightweight server exposes **MAD spend spike detection only** (`agentbill_audit_spend`, no SaaS pricing diff or EU DPP/GPSR checks, and no Pay-Per-Event billing charged in code). For the full 4-tool MIT CLI, MCP server, and local-first billing forensics web workstation (CSV/JSON/PDF parsers, vector Dispute Evidence PDFs, client agency invoices, and guardrail generators), see **[github.com/ttthkim-hue/agentbill](https://github.com/ttthkim-hue/agentbill)**.

## Features

- **Streamable HTTP MCP Transport** (`POST /mcp`, `GET /health`)
- **Modified Z-Score (MAD) Anomaly Detection** (`agentbill_audit_spend` tool)
- **Recommended Daily Cap Calculation** based on robust median spend

## Input

- `daily_spend` (`array<number>`, required): Daily AI API spend values in USD.
- `threshold_z` (`number`, default `3.5`): Modified Z-Score threshold for flagging anomalies.

## Output

Returns `median_usd`, `mad_usd`, `anomaly_count`, `anomalies`, `recommended_daily_cap_usd`, and `billing_charged: false`.
