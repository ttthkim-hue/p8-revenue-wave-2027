# P8 Compliance & MeshForge Commercial Suite

[![P8 Revenue Wave CI/CD](https://github.com/ttthkim-hue/p8-revenue-wave-2027/actions/workflows/revenue_ci_cd.yml/badge.svg)](https://github.com/ttthkim-hue/p8-revenue-wave-2027/actions/workflows/revenue_ci_cd.yml)

Zero-upload browser validators, GitHub Actions, and commercial B2B APIs for EU regulatory compliance and 3D asset pipelines.

## Live Tools & Landing Pages (Cloudflare Pages)

- **Compliance & 3D Hub**: https://meshforge-wasm-pseo.pages.dev/
- **ZUGFeRD / Factur-X EN 16931 Validator**: https://meshforge-wasm-pseo.pages.dev/zugferd-facturx.html
- **EAA PDF/UA-1 Accessibility Auditor**: https://meshforge-wasm-pseo.pages.dev/pdfua-accessibility.html
- **EU CRA SBOM Gate (`cra-gate`)**: https://meshforge-wasm-pseo.pages.dev/eu-cra-sbom-action.html

## Products & Pricing

| Module | Purpose | Free / OSS | Commercial Tier |
| :--- | :--- | :--- | :--- |
| `zugferd_facturx_api` | EN 16931 CII XML + PDF/A-3 e-invoicing | In-browser XML builder | **$29/mo** REST API |
| `pdfua_fix` | EAA PDF/UA-1 accessibility remediation | In-browser PDF audit | **$19/mo** REST API |
| `cra-gate` | EU CRA & BSI TR-03183-2 SBOM GitHub Action | MIT OSS Action | **$49/mo** Team VEX |
| `apify_mcp_actors` | SaaS pricing diff, EU DPP/GPSR, review painpoints | Open-source MCP router | Pay-Per-Event Apify |
| `paddle_license_worker` | HMAC-SHA256 Paddle webhook & KV license store | Included | Cloudflare Workers |

## Quickstart (Local API & Tests)

```bash
pip install -r zugferd_facturx_api/requirements.txt
pytest -q
node --test paddle_license_worker/test_license_worker.mjs
```
