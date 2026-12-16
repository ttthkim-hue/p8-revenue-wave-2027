# AgentBill Guard MCP

Apify Standby Streamable HTTP MCP server for AI API spend spike detection using Modified Z-Score (MAD).

## Features

- **Streamable HTTP MCP Transport** (`POST /mcp`, `GET /health`)
- **Modified Z-Score (MAD) Anomaly Detection** (`agentbill_audit_spend` tool)
- **Recommended Daily Cap Calculation** based on robust median spend
- **Pay-per-Event Ready** for AI FinOps monitoring workflows

## Input

- `daily_spend` (`array<number>`, required): Daily AI API spend values in USD.
- `threshold_z` (`number`, default `3.5`): Modified Z-Score threshold for flagging anomalies.

## Output

Returns `median_usd`, `mad_usd`, `anomaly_count`, `anomalies`, and `recommended_daily_cap_usd`.
