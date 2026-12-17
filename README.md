# P8 Compliance & MeshForge Commercial Suite

[![P8 Revenue Wave CI/CD](https://github.com/ttthkim-hue/p8-revenue-wave-2027/actions/workflows/revenue_ci_cd.yml/badge.svg)](https://github.com/ttthkim-hue/p8-revenue-wave-2027/actions/workflows/revenue_ci_cd.yml)
[![Apify Store — AgentBill Guard MCP](https://img.shields.io/badge/Apify%20Store-AgentBill%20Guard%20MCP-00c853)](https://apify.com/ttthkim/p8-revenue-wave-2027)
[![Live Validators](https://img.shields.io/badge/Live%20Tools-meshforge--wasm--pseo.pages.dev-38bdf8)](https://meshforge-wasm-pseo.pages.dev/)
[![Glama MCP Server](https://glama.ai/mcp/servers/ttthkim-hue/p8-revenue-wave-2027/badges/score.svg)](https://glama.ai/mcp/servers/ttthkim-hue/p8-revenue-wave-2027)
[![Listed on mcpservers.org](https://mcpservers.org/badge.svg)](https://mcpservers.org/servers/ttthkim-hue/p8-revenue-wave-2027)

Zero-upload browser validators, GitHub Actions, Apify Pay-Per-Event MCP server, and commercial B2B APIs for EU regulatory compliance and 3D asset pipelines — backed by live **Paddle Billing** checkout and **Cloudflare Workers KV** instant license provisioning.

## Live Tools & Instant Checkout (Cloudflare Pages)

- **Compliance & 3D Hub + License Verifier**: https://meshforge-wasm-pseo.pages.dev/
- **ZUGFeRD 2.3 / Factur-X EN 16931 Validator ($29/mo API)**: https://meshforge-wasm-pseo.pages.dev/zugferd-facturx.html
- **EAA PDF/UA-1 Accessibility Auditor ($19/mo API)**: https://meshforge-wasm-pseo.pages.dev/pdfua-accessibility.html
- **EU CRA SBOM Gate (`cra-gate`, Free OSS / $49/mo Pro)**: https://meshforge-wasm-pseo.pages.dev/eu-cra-sbom-action.html
- **AgentBill Guard MCP (Apify Store)**: https://apify.com/ttthkim/p8-revenue-wave-2027

## Products & Pricing

| Module | Purpose | Free / OSS | Commercial Tier (Live Paddle) |
| :--- | :--- | :--- | :--- |
| `zugferd_facturx_api` | EN 16931 CII XML + PDF/A-3 e-invoicing | In-browser XML builder | **$29/mo** REST API |
| `pdfua_fix` | EAA PDF/UA-1 accessibility remediation | In-browser PDF audit | **$19/mo** REST API |
| `cra-gate` / MeshForge Pro | EU CRA & BSI TR-03183-2 SBOM + 3D QA | MIT OSS Action + WASM | **$49/mo** Pro Suite |
| `agentbill-apify-mcp` | AI Agent billing guardrails & SaaS pricing MCP | Open-source MCP server | **Pay-Per-Event** on Apify Store |
| `paddle_license_worker` | HMAC-SHA256 Paddle webhook & KV license store | Included | Cloudflare Workers (`p8-paddle-license-worker`) |

## MCP Client Quickstart (`AgentBill Guard MCP`)

```json
{
  "mcpServers": {
    "agentbill-guard": {
      "url": "https://apify.com/ttthkim/p8-revenue-wave-2027"
    }
  }
}
```

## Quickstart (Local API & Tests)

```bash
pip install -r zugferd_facturx_api/requirements.txt
pytest -q
node --test paddle_license_worker/test_license_worker.mjs
```

## Top Compliance Error Diagnostics (30 Free Guides)

- **EN 16931 / ZUGFeRD**: [BR-DE-15 Buyer Reference](https://meshforge-wasm-pseo.pages.dev/errors/br-de-15-buyer-reference-error.html) · [BR-DE-16 Seller VAT ID](https://meshforge-wasm-pseo.pages.dev/errors/br-de-16-seller-tax-id-error.html) · [BR-CO-10 Line Net Sum](https://meshforge-wasm-pseo.pages.dev/errors/br-co-10-line-net-sum-mismatch.html)
- **EAA PDF/UA Matterhorn**: [01-001 Untagged Content](https://meshforge-wasm-pseo.pages.dev/errors/matterhorn-01-001-untagged-real-content.html) · [01-005 MarkInfo](https://meshforge-wasm-pseo.pages.dev/errors/matterhorn-01-005-missing-markinfo.html) · [06-002 XMP Title](https://meshforge-wasm-pseo.pages.dev/errors/matterhorn-06-002-missing-xmp-title.html)
- **EU CRA & BSI TR-03183-2**: [CRA Annex I SBOM](https://meshforge-wasm-pseo.pages.dev/errors/eu-cra-annex-i-sbom-cyclonedx-validator.html) · [BSI TR-03183-2](https://meshforge-wasm-pseo.pages.dev/errors/bsi-tr-03183-2-sbom-compliance-checker.html) · [GitHub Action (`cra-gate` v1.0.0)](https://github.com/ttthkim-hue/cra-gate)

- **MeshForge 3D QA Gate (`meshforge-qa-gate`)**: [GitHub Action](https://github.com/ttthkim-hue/meshforge-qa-gate) · [Superhive MeshForge-RS](https://superhivemarket.com/creator/products/meshforge-rs)

## 30-Second Free Trial -> Instant API Key

1. Run any browser validator free with zero file upload at [meshforge-wasm-pseo.pages.dev](https://meshforge-wasm-pseo.pages.dev/).
2. Need CI/CD or REST API automation? Subscribe via Paddle (**$19/mo PDF/UA** · **$29/mo ZUGFeRD** · **$49/mo EU CRA Pro**) for instant Cloudflare KV key provisioning.
