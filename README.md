# MeshForge Studio & AgentBill — Licensing & Distribution Hub

[![P8 Revenue Wave CI/CD](https://github.com/ttthkim-hue/p8-revenue-wave-2027/actions/workflows/revenue_ci_cd.yml/badge.svg)](https://github.com/ttthkim-hue/p8-revenue-wave-2027/actions/workflows/revenue_ci_cd.yml)
[![Live Hub](https://img.shields.io/badge/Live%20Hub-meshforge--wasm--pseo.pages.dev-38bdf8)](https://meshforge-wasm-pseo.pages.dev/)
[![Glama MCP Server](https://glama.ai/mcp/servers/ttthkim-hue/p8-revenue-wave-2027/badges/score.svg)](https://glama.ai/mcp/servers/ttthkim-hue/p8-revenue-wave-2027)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/ttthkim-hue/p8-revenue-wave-2027)

Production licensing hub, client-side GLB preflight landing page, and full v2.0.0 **AgentBill Billing Forensics** 5-tool Node.js MCP server (`Streamable HTTP` + `Stdio`) for **MeshForge Studio** (priority #1) and **AgentBill** (priority #2).

## Live Services & Open-Source Repositories

- **Landing Hub & Client-Side JS GLB Preflight**: https://meshforge-wasm-pseo.pages.dev/
- **Paddle Edge License Worker**: `https://p8-paddle-license-worker.ttthkim.workers.dev` (`/health`, `GET /v1/license/lookup`, `POST /v1/license/verify`)
- **MeshForge-RS Community Edition v1.1.0 (Free GPLv3 — Windows / macOS / Linux)**: https://github.com/ttthkim-hue/meshforge-rs
- **Free Open QA Gate CLI (`meshforge_qa_gate`, MIT)**: https://github.com/ttthkim-hue/meshforge-qa-gate
- **AgentBill Billing Forensics Suite (MIT)**: https://github.com/ttthkim-hue/agentbill · https://ttthkim-hue.github.io/agentbill/ · [3 Sample Audit PDFs](https://meshforge-wasm-pseo.pages.dev/agentbill-samples.html)
- **Trust, Terms & Privacy**: [Trust & SLA](https://meshforge-wasm-pseo.pages.dev/trust.html) · [Terms](https://meshforge-wasm-pseo.pages.dev/terms.html) · [Privacy](https://meshforge-wasm-pseo.pages.dev/privacy.html) · [OpenAPI 3.1](https://meshforge-wasm-pseo.pages.dev/openapi.json)

## Commercial Licensing (MeshForge Pro Team)

| Tier | Scope | Pricing | Fulfillment |
| :--- | :--- | :--- | :--- |
| **Open QA Gate & Community Add-On** | 10-gate offline GLB/OBJ audit CLI (`meshforge_qa_gate`, MIT) + `MeshForge-RS` Community 2K PBR (GPLv3) | **$0** | Public GitHub repositories |
| **MeshForge Pro Team** | Offline `MeshForge-RS v1.1.0` Pro bundle (Blender 4.2–5.2+ extension, native Rust CLI, 4-tool local MCP — Win/macOS/Linux) + `meshforge_qa_gate` | **$49/mo** (Paddle MoR) | Instant Cloudflare KV license key (`MF-PRO-`) + private link emailed within 1 business day (Worker v2.0 also supports expiring HMAC-SHA256 R2 signed downloads & optional `$29` `MF-IND-` one-time key verification; 14-day refund policy) |

## AgentBill Billing Forensics MCP Server (v2.0.0, 5 Tools)

Exposes the 8-module AgentBill forensics core (`agentbill_audit_content`, `agentbill_generate_dispute_pdf`, `agentbill_generate_client_invoices`, `agentbill_generate_fix_configs`, and `agentbill_audit_spend`) over both Stdio (`agentbill-apify-mcp/stdio.mjs`) and Streamable HTTP (`agentbill-apify-mcp/server.mjs`):

```json
{
  "mcpServers": {
    "agentbill-mcp": {
      "command": "node",
      "args": ["path/to/p8-revenue-wave-2027/agentbill-apify-mcp/stdio.mjs"]
    }
  }
}
```

## Verification Tests

```bash
node --test paddle_license_worker/test_license_worker.mjs
npm --prefix agentbill-apify-mcp install --omit=dev
node --test agentbill-apify-mcp/tests/test_agentbill_mcp.mjs
```

## Archived Prototypes (`_archived_20261217/`)

Earlier unhosted/prototype EU compliance and legacy Python MCP files were retired from the live storefront and archived under `_archived_20261217/`.
