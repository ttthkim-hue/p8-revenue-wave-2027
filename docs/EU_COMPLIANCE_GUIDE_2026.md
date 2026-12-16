# Fixing EN 16931 / ZUGFeRD 2.3 (`BR-DE-15`, `BR-CO-26`) & EU CRA SBOM Errors in CI/CD

As German B2B e-invoicing (E-Rechnung / ZUGFeRD 2.3 / XRechnung) and EU Cyber Resilience Act (CRA) / BSI TR-03183-2 SBOM mandates ramp up, teams hit two recurring blockers:

1. **ZUGFeRD / EN 16931 Schema Rejections** (`BR-DE-15`, `BR-CO-26`, `BR-S-08`): missing buyer reference (`BT-10`), rounding mismatches on VAT breakdowns, or invalid PDF/A-3b XML attachments.
2. **EU CRA & PDF/UA (EAA 2025) Gate Failures**: missing CycloneDX/SPDX supplier fields or untagged PDF structure trees (`Matterhorn 01-001`).

## Zero-Upload Instant Diagnostics (Browser WASM)

You can validate sensitive invoices, PDFs, and SBOMs **100% locally in your browser** (zero server upload):

- **ZUGFeRD / XRechnung `BR-DE-15` Guide & Live Validator**: https://meshforge-wasm-pseo.pages.dev/errors/br-de-15.html
- **PDF/UA `Matterhorn 01-001` (EAA 2025) Guide**: https://meshforge-wasm-pseo.pages.dev/errors/matterhorn-01-001.html
- **EU CRA Article 14 / SBOM Guide**: https://meshforge-wasm-pseo.pages.dev/errors/eu-cra-article-14.html

## Automate in CI/CD & AI Agents

- **GitHub Action (`cra-gate`)**: https://github.com/ttthkim-hue/cra-gate
- **AgentBill Guard & EU Compliance MCP**: https://github.com/ttthkim-hue/p8-revenue-wave-2027
