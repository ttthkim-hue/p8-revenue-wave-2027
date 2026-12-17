# AgentBill Billing Forensics MCP Server (v2.0.0)

Full 8-module **AgentBill** billing forensics core exposed over both **Streamable HTTP MCP** (`POST /mcp`, `GET /health`) and **Stdio JSON-RPC 2.0** (`stdio.mjs`), powered by the MIT core in **[github.com/ttthkim-hue/agentbill](https://github.com/ttthkim-hue/agentbill)**.

## Tools (5)

1. **`agentbill_audit_content`**: Parses raw OpenAI, Anthropic, Gemini, or AWS Bedrock CSV/JSON/JSONL or base64 PDF billing exports, detects runaway spikes via Modified Z-Score (MAD), reconciles rate-card deltas, projects savings, and drafts a dispute letter.
2. **`agentbill_generate_dispute_pdf`**: Builds a multi-page vector Dispute & Refund Evidence Pack PDF (base64).
3. **`agentbill_generate_client_invoices`**: Splits agency CSV/JSON usage logs by client/project/API key and renders client-ready vector PDF invoices (base64).
4. **`agentbill_generate_fix_configs`**: Generates `agentbill-guard.ts`, `litellm-guard.yaml`, and `n8n-circuit-breaker.json`.
5. **`agentbill_audit_spend`**: Lightweight MAD anomaly detector on a daily USD spend array (`billing_charged: false`).
