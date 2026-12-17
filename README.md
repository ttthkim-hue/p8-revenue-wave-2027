# MeshForge Studio & AgentBill — Licensing & Distribution Hub

[![P8 Revenue Wave CI/CD](https://github.com/ttthkim-hue/p8-revenue-wave-2027/actions/workflows/revenue_ci_cd.yml/badge.svg)](https://github.com/ttthkim-hue/p8-revenue-wave-2027/actions/workflows/revenue_ci_cd.yml)
[![Live Hub](https://img.shields.io/badge/Live%20Hub-meshforge--wasm--pseo.pages.dev-38bdf8)](https://meshforge-wasm-pseo.pages.dev/)
[![Glama MCP Server](https://glama.ai/mcp/servers/ttthkim-hue/p8-revenue-wave-2027/badges/score.svg)](https://glama.ai/mcp/servers/ttthkim-hue/p8-revenue-wave-2027)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/ttthkim-hue/p8-revenue-wave-2027)

Production licensing hub, client-side GLB preflight landing page, and minimal MAD spend-anomaly MCP server for **MeshForge Studio** (priority #1) and **AgentBill** (priority #2).

## Live Services & Open-Source Repositories

- **Landing Hub & Client-Side JS GLB Preflight**: https://meshforge-wasm-pseo.pages.dev/
- **Paddle Edge License Worker**: `https://p8-paddle-license-worker.ttthkim.workers.dev` (`/health`, `GET /v1/license/lookup`, `POST /v1/license/verify`)
- **Free Open QA Gate CLI (`meshforge_qa_gate`, MIT)**: https://github.com/ttthkim-hue/meshforge-qa-gate
- **AgentBill Billing Forensics Suite (MIT, full 4-tool CLI/MCP/web)**: https://github.com/ttthkim-hue/agentbill · https://ttthkim-hue.github.io/agentbill/
- **Trust, Terms & Privacy**: [Trust & SLA](https://meshforge-wasm-pseo.pages.dev/trust.html) · [Terms](https://meshforge-wasm-pseo.pages.dev/terms.html) · [Privacy](https://meshforge-wasm-pseo.pages.dev/privacy.html) · [OpenAPI 3.1](https://meshforge-wasm-pseo.pages.dev/openapi.json)

## Commercial Licensing (MeshForge Pro Team)

| Tier | Scope | Pricing | Fulfillment |
| :--- | :--- | :--- | :--- |
| **Open QA Gate** | 10-gate offline GLB/OBJ audit CLI + HTML scorecard | **$0** (MIT) | Public GitHub repository |
| **MeshForge Pro Team** | Offline `MeshForge-RS v1.1.0` Pro bundle (Blender 4.2–5.2+ extension, native Rust CLI, 4-tool local MCP) + `meshforge_qa_gate` | **$49/mo** (Paddle MoR) | Instant Cloudflare KV license key + private download link emailed within 1 business day (14-day refund policy) |

## Minimal Local Stdio MCP Server (`agentbill-mad-audit-mcp`)

`mcp_stdio_server.py` exposes a zero-dependency stdio JSON-RPC 2.0 server with a single deterministic tool (`agentbill_audit_spend` using Modified Z-Score MAD anomaly detection):

```json
{
  "mcpServers": {
    "agentbill-mad-audit": {
      "command": "python",
      "args": ["path/to/p8-revenue-wave-2027/mcp_stdio_server.py"]
    }
  }
}
```

## Verification Tests

```bash
node --test paddle_license_worker/test_license_worker.mjs
python -m py_compile mcp_stdio_server.py agentbill-apify-mcp/server.py
pytest -q agentbill-apify-mcp/tests/test_agentbill_mcp.py
```

## Archived Prototypes (`_archived_20261217/`)

Earlier unhosted/prototype EU compliance and secondary experiments (`zugferd_facturx_api`, `pdfua_fix`, `slopshield`, `c2pa_verify`, `apify_mcp_actors`, `growth_engine`, `upgrades`, `tonggwapass_v1_0_1`) were retired from the live storefront and archived under `_archived_20261217/`.
