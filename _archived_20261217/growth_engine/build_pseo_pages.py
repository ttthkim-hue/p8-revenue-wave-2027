#!/usr/bin/env python3
"""Deterministic Programmatic SEO (pSEO) Static Page Generator for Live P8 Compliance Hub.

Wires all 30 high-intent compliance & error-code pages directly to:
  - Real deterministic client-side rule validator (EN 16931 / PDF/UA / EU CRA SBOM)
  - Failing vs. Passing sample loader + 1-click Copy API/CLI snippet
  - Live `/p8-checkout.js` (Paddle.js v2 Overlay + live Client-side Token + 3 live Price IDs)
  - Live Cloudflare Worker (`https://p8-paddle-license-worker.ttthkim.workers.dev/v1/license/lookup` & `/verify`)
  - JSON-LD (`SoftwareApplication` + `FAQPage` + `BreadcrumbList`), OpenGraph/Twitter meta,
    internal cross-links, 34-URL `sitemap.xml` with `lastmod`, and `llms.txt`.

Zero external dependencies (Python 3 stdlib only), $0 paid API, 0% GPU touch.
"""
from __future__ import annotations

import argparse
import html
import json
from pathlib import Path
from typing import Any

WORKER_BASE = "https://p8-paddle-license-worker.ttthkim.workers.dev"
LASTMOD_DATE = "2026-12-17"

PRODUCT_META: dict[str, dict[str, str]] = {
    "zugferd": {
        "name": "ZUGFeRD / Factur-X EN 16931 API",
        "price": "$29/mo",
        "price_num": "29",
        "price_id": "pri_01m9yvh8aevvhm3r1t34age73s",
        "key_prefix": "ZF-PRO-YOUR-KEY",
        "hub_href": "/zugferd-facturx.html",
        "cta_label": "Automate PDF/A-3 via API — $29/mo",
        "sample_input": '{"invoice_number":"INV-2026-1001","bt10_buyer_ref":"991-12345-67","bt2_issue_date":"20261216","seller_vat_id":"DE123456789","net":"200.00","vat":"38.00","gross":"238.00","lines":[{"id":1,"net":"200.00"}]}',
        "failing_input": '{"invoice_number":"INV-2026-1001","bt10_buyer_ref":"","bt2_issue_date":"2026-12-16","seller_vat_id":"","net":"200.00","vat":"38.00","gross":"239.00","lines":[]}',
    },
    "pdfua": {
        "name": "PDF/UA Accessibility Remediation API",
        "price": "$19/mo",
        "price_num": "19",
        "price_id": "pri_01m9yvjsss1z3w5pam0e6gpzcf",
        "key_prefix": "UA-PRO-YOUR-KEY",
        "hub_href": "/pdfua-accessibility.html",
        "cta_label": "Auto-Fix PDF/UA via API — $19/mo",
        "sample_input": '{"mark_info_marked":true,"struct_tree_root":true,"lang":"en-US","dc_title":"Invoice 2026","display_doc_title":true,"untagged_figures":0,"heading_skip":false}',
        "failing_input": '{"mark_info_marked":false,"struct_tree_root":false,"lang":"","dc_title":"","display_doc_title":false,"untagged_figures":3,"heading_skip":true}',
    },
    "meshforge": {
        "name": "EU CRA / MeshForge Pro",
        "price": "$49/mo",
        "price_num": "49",
        "price_id": "pri_01m9zdtdrgpq7mxf19v84xa9yj",
        "key_prefix": "MF-PRO-YOUR-KEY",
        "hub_href": "/eu-cra-sbom-action.html",
        "cta_label": "Unlock EU CRA Pro CI/CD — $49/mo",
        "sample_input": '{"bomFormat":"CycloneDX","specVersion":"1.6","metadata":{"supplier":{"name":"Acme GmbH"}},"components":[{"name":"openssl","version":"3.2.1","purl":"pkg:generic/openssl@3.2.1","hashes":[{"alg":"SHA-256","content":"e3b0c442"}]}]}',
        "failing_input": '{"bomFormat":"CycloneDX","specVersion":"1.4","metadata":{},"components":[{"name":"openssl","version":""}]}',
    },
}


def render_error_page(
    item: dict[str, Any],
    base_url: str,
    siblings: list[dict[str, Any]],
) -> str:
    slug = item["slug"]
    product = item["product"]
    meta = PRODUCT_META[product]
    root = base_url.rstrip("/")
    canonical = f"{root}/errors/{slug}.html"
    title = html.escape(item["title"])
    code = html.escape(item["code"])
    intent = html.escape(item["intent"])
    fix_summary = html.escape(item["fix_summary"])
    cta_label = html.escape(meta["cta_label"])
    sample_json = html.escape(meta["sample_input"])
    failing_json = meta["failing_input"]

    related_links = "\n".join(
        f'        <li><a href="/errors/{html.escape(s["slug"])}.html"><strong>{html.escape(s["code"])}</strong> — {html.escape(s["title"])}</a></li>'
        for s in siblings
        if s["slug"] != slug
    )

    json_ld = json.dumps(
        {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "SoftwareApplication",
                    "name": f"{meta['name']} — {item['code']} Validator",
                    "applicationCategory": "DeveloperApplication",
                    "operatingSystem": "Web, REST API",
                    "offers": {
                        "@type": "Offer",
                        "price": meta["price_num"],
                        "priceCurrency": "USD",
                    },
                    "url": canonical,
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "P8 Compliance Hub", "item": f"{root}/"},
                        {"@type": "ListItem", "position": 2, "name": meta["name"], "item": f"{root}{meta['hub_href']}"},
                        {"@type": "ListItem", "position": 3, "name": item["code"], "item": canonical},
                    ],
                },
                {
                    "@type": "FAQPage",
                    "mainEntity": [
                        {
                            "@type": "Question",
                            "name": f"How do I fix {item['code']}?",
                            "acceptedAnswer": {"@type": "Answer", "text": item["fix_summary"]},
                        },
                        {
                            "@type": "Question",
                            "name": f"Can I automate {item['code']} validation via REST API?",
                            "acceptedAnswer": {
                                "@type": "Answer",
                                "text": f"Yes. Validate locally in-browser for free, or activate {meta['name']} ({meta['price']}) via Paddle Checkout for instant Cloudflare Workers KV API key provisioning.",
                            },
                        },
                    ],
                },
            ],
        },
        ensure_ascii=False,
    )

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>{title} | P8 Compliance Hub</title>
  <meta name="description" content="{fix_summary}"/>
  <meta name="robots" content="index,follow,max-snippet:-1"/>
  <link rel="canonical" href="{canonical}"/>
  <meta property="og:type" content="article"/>
  <meta property="og:site_name" content="P8 Compliance &amp; MeshForge WASM"/>
  <meta property="og:title" content="{title} | P8 Compliance Hub"/>
  <meta property="og:description" content="{fix_summary}"/>
  <meta property="og:url" content="{canonical}"/>
  <meta name="twitter:card" content="summary"/>
  <meta name="twitter:title" content="{title} | P8 Compliance Hub"/>
  <meta name="twitter:description" content="{fix_summary}"/>
  <script src="https://cdn.paddle.com/paddle/v2/paddle.js" defer></script>
  <script src="/p8-checkout.js" defer></script>
  <script type="application/ld+json">{json_ld}</script>
  <style>
    :root{{--bg:#0b1120;--card:#111827;--border:#1f2937;--text:#e5e7eb;--muted:#9ca3af;--accent:#38bdf8;--green:#34d399;--red:#f87171}}
    *{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--text);font-family:system-ui,sans-serif;line-height:1.6}}
    header,main,footer{{max-width:920px;margin:0 auto;padding:18px 24px}}
    header{{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;border-bottom:1px solid var(--border)}}
    header a,footer a,.related a{{color:var(--accent);text-decoration:none;font-size:14px}}
    header strong{{color:var(--text)}}
    .badge{{display:inline-block;padding:3px 10px;border-radius:999px;background:#0f172a;border:1px solid var(--accent);color:var(--accent);font-size:12px;font-weight:600}}
    .trust{{font-size:12px;color:var(--muted);margin-top:8px}}
    .card{{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:20px;margin:18px 0}}
    textarea{{width:100%;min-height:110px;background:#020617;color:#cbd5e1;border:1px solid var(--border);border-radius:8px;padding:12px;font-family:monospace;font-size:13px}}
    .actions{{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px}}
    button,.btn{{padding:10px 15px;border-radius:6px;border:0;background:var(--accent);color:#0b1120;font-weight:600;cursor:pointer;text-decoration:none;font-size:14px}}
    .btn-sec{{background:transparent;color:var(--accent);border:1px solid var(--accent)}}
    .btn-green{{background:var(--green);color:#022c22}}
    #p8-contextual-upsell{{display:none;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;background:#0f172a;border:1px solid var(--green);border-radius:8px;padding:14px;margin-top:14px}}
    pre{{background:#020617;border:1px solid var(--border);padding:12px;border-radius:8px;overflow:auto;font-size:12px;color:#cbd5e1}}
    .related{{padding-left:18px;margin:8px 0 0}}
    .related li{{margin:6px 0}}
    footer{{border-top:1px solid var(--border);color:var(--muted);font-size:13px}}
  </style>
</head>
<body>
  <header>
    <a href="/"><strong>&larr; P8 Compliance Hub</strong></a>
    <nav style="display:flex;gap:14px;flex-wrap:wrap">
      <a href="{meta['hub_href']}">Full Validator</a>
      <a href="/zugferd-facturx.html">ZUGFeRD</a>
      <a href="/pdfua-accessibility.html">PDF/UA</a>
      <a href="/eu-cra-sbom-action.html">EU CRA</a>
      <a href="/#license-verify">Verify Key</a>
    </nav>
  </header>
  <main>
    <span class="badge">{code}</span>
    <h1>{title}</h1>
    <p style="color:var(--muted)"><strong>Root Cause:</strong> {intent}</p>
    <section class="card">
      <h2 style="margin-top:0;font-size:18px">Deterministic Fix</h2>
      <p>{fix_summary}</p>
    </section>
    <section class="card">
      <h2 style="margin-top:0;font-size:18px">Instant Zero-Upload Rule Validator ({code})</h2>
      <textarea id="payload">{sample_json}</textarea>
      <div class="actions">
        <button id="checkBtn">Validate Locally (Free)</button>
        <button id="failBtn" class="btn-sec">Load Failing Sample</button>
        <button class="btn-green" data-paddle-plan="{product}">{cta_label}</button>
      </div>
      <div class="trust">100% client-side execution (zero data leaves your browser) · Instant VAT/GST invoice via Paddle Merchant of Record · Cancel anytime</div>
      <pre id="result">Click "Validate Locally (Free)" or "Load Failing Sample" to run deterministic rule checks...</pre>
      <div id="p8-contextual-upsell">
        <span>Automate <strong>{code}</strong> checks in CI/CD or ERP pipelines — instant API key via Paddle:</span>
        <button class="btn-green" data-paddle-plan="{product}">Get Instant API Key ({meta['price']})</button>
      </div>
    </section>
    <section class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
        <h2 style="margin:0;font-size:16px">Live License Verification ({meta['price']} — Paddle + Cloudflare Workers KV)</h2>
        <button id="copyCurlBtn" class="btn-sec" style="padding:5px 10px;font-size:12px">Copy curl</button>
      </div>
      <pre id="curlSnippet">curl -X POST {WORKER_BASE}/v1/license/verify \
  -H "content-type: application/json" \
  -d '{{"license_key":"{meta['key_prefix']}","product_code":"{product}"}}'</pre>
    </section>
    <section class="card">
      <h2 style="margin-top:0;font-size:16px">Related Compliance Guides</h2>
      <ul class="related">
{related_links}
      </ul>
    </section>
  </main>
  <footer>
    P8 Compliance &amp; MeshForge WASM · <a href="/">Hub</a> · <a href="/sitemap.xml">sitemap.xml</a> · <a href="/llms.txt">llms.txt</a> · <a href="https://github.com/ttthkim-hue/p8-revenue-wave-2027" target="_blank" rel="noopener">GitHub</a>
  </footer>
  <script>
    const FAILING_SAMPLE = {json.dumps(failing_json)};
    const PRODUCT = {json.dumps(product)};
    const RULE_CODE = {json.dumps(item["code"])};

    function validateDeterministic(p) {{
      const issues = [];
      if (PRODUCT === "zugferd") {{
        if (!p.bt10_buyer_ref || !String(p.bt10_buyer_ref).trim()) issues.push("BR-DE-15: Missing Buyer Reference (BT-10 / Leitweg-ID)");
        if (!p.seller_vat_id || !String(p.seller_vat_id).trim()) issues.push("BR-DE-16: Missing Seller VAT/Tax ID (BT-31/BT-32)");
        if (!/^\\d{{8}}$/.test(String(p.bt2_issue_date || ""))) issues.push("BT-2: Issue date must use format 102 (YYYYMMDD)");
        const net = parseFloat(p.net || 0), vat = parseFloat(p.vat || 0), gross = parseFloat(p.gross || 0);
        if (Math.abs((net + vat) - gross) > 0.01) issues.push("BR-CO-15: Grand total (" + gross.toFixed(2) + ") != net + vat (" + (net + vat).toFixed(2) + ")");
        if (!Array.isArray(p.lines) || p.lines.length === 0) issues.push("BR-16: At least one invoice line (BG-25) is required");
      }} else if (PRODUCT === "pdfua") {{
        if (p.mark_info_marked !== true) issues.push("Matterhorn 01-005: Catalog MarkInfo /Marked must be true");
        if (p.struct_tree_root !== true) issues.push("Matterhorn 01-001: Missing StructTreeRoot / untagged real content");
        if (!p.lang || !String(p.lang).trim()) issues.push("Matterhorn 11-001: Missing document /Lang attribute (e.g. en-US)");
        if (!p.dc_title || !String(p.dc_title).trim()) issues.push("Matterhorn 06-002: Missing XMP dc:title metadata");
        if (p.display_doc_title !== true) issues.push("Matterhorn 07-001: ViewerPreferences DisplayDocTitle must be true");
        if (Number(p.untagged_figures || 0) > 0) issues.push("Matterhorn 13-004: Figure tags missing /Alt text (" + p.untagged_figures + ")");
        if (p.heading_skip === true) issues.push("Matterhorn 14-001: Heading hierarchy skipped (e.g. H1 -> H3)");
      }} else {{
        if (!p.bomFormat || !["CycloneDX", "SPDX"].includes(p.bomFormat)) issues.push("CRA Annex I: bomFormat must be CycloneDX or SPDX");
        const sup = p.metadata && p.metadata.supplier && p.metadata.supplier.name;
        if (!sup) issues.push("BSI TR-03183-2: Missing metadata.supplier.name");
        const comps = Array.isArray(p.components) ? p.components : [];
        if (comps.length === 0) issues.push("EU CRA: At least one SBOM component is required");
        comps.forEach((c, idx) => {{
          if (!c.version) issues.push("Component[" + idx + "] (" + (c.name || "unknown") + "): missing version");
          if (!c.purl) issues.push("Component[" + idx + "] (" + (c.name || "unknown") + "): missing purl");
        }});
      }}
      return issues;
    }}

    let freeRuns = 0;
    function runCheck() {{
      const raw = document.getElementById("payload").value.trim();
      const outEl = document.getElementById("result");
      try {{
        const parsed = JSON.parse(raw);
        const issues = validateDeterministic(parsed);
        outEl.style.borderColor = issues.length === 0 ? "var(--green)" : "var(--red)";
        outEl.textContent = JSON.stringify({{
          rule: RULE_CODE,
          status: issues.length === 0 ? "PASS" : "FAIL",
          issues_count: issues.length,
          issues: issues,
          mode: "client_side_zero_upload"
        }}, null, 2);
      }} catch (err) {{
        outEl.style.borderColor = "var(--red)";
        outEl.textContent = JSON.stringify({{
          rule: RULE_CODE,
          status: "INVALID_JSON",
          error: String(err)
        }}, null, 2);
      }}
      freeRuns += 1;
      const upsell = document.getElementById("p8-contextual-upsell");
      if (upsell) upsell.style.display = "flex";
      if (freeRuns === 3 && window.P8Checkout) {{
        window.P8Checkout.open(PRODUCT, PRODUCT);
      }}
    }}

    document.getElementById("checkBtn").addEventListener("click", runCheck);
    document.getElementById("failBtn").addEventListener("click", function () {{
      document.getElementById("payload").value = FAILING_SAMPLE;
      runCheck();
    }});
    document.getElementById("copyCurlBtn").addEventListener("click", function () {{
      const txt = document.getElementById("curlSnippet").textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(txt);
      this.textContent = "Copied!";
      setTimeout(() => {{ this.textContent = "Copy curl"; }}, 1500);
    }});
  </script>
</body>
</html>
"""


def build_site(matrix_path: Path, out_dir: Path) -> dict[str, Any]:
    data = json.loads(matrix_path.read_text(encoding="utf-8"))
    base_url = data["base_url"].rstrip("/")
    pages = data["pages"]

    by_product: dict[str, list[dict[str, Any]]] = {}
    for item in pages:
        by_product.setdefault(item["product"], []).append(item)

    errors_dir = out_dir / "errors"
    errors_dir.mkdir(parents=True, exist_ok=True)

    urls = [
        (f"{base_url}/", "1.0"),
        (f"{base_url}/zugferd-facturx.html", "0.9"),
        (f"{base_url}/pdfua-accessibility.html", "0.9"),
        (f"{base_url}/eu-cra-sbom-action.html", "0.9"),
    ]
    llms_lines = [
        "# P8 Compliance & MeshForge WASM Tools",
        "> Client-side regulatory validators and commercial B2B compliance APIs (Paddle Live + Cloudflare Workers KV).",
        "",
        f"- Hub & GLB/STL WASM Inspector: {base_url}/",
        f"- ZUGFeRD / Factur-X EN 16931 XML Builder & Validator ($29/mo API): {base_url}/zugferd-facturx.html",
        f"- EAA PDF/UA-1 Accessibility Preflight Auditor ($19/mo API): {base_url}/pdfua-accessibility.html",
        f"- EU CRA SBOM Validator & GitHub Action (Free OSS / $49/mo Pro): {base_url}/eu-cra-sbom-action.html",
        f"- Live License Worker: {WORKER_BASE}/v1/license/verify",
        "- Apify Store AgentBill Guard MCP: https://apify.com/ttthkim/p8-revenue-wave-2027",
        "- GitHub Monorepo: https://github.com/ttthkim-hue/p8-revenue-wave-2027",
        "- EU CRA Action Repo: https://github.com/ttthkim-hue/cra-gate",
        "",
        "## High-Intent Error & Compliance Guides (30 Pages)",
    ]

    generated = 0
    for item in pages:
        siblings = by_product[item["product"]][:5]
        target = errors_dir / f"{item['slug']}.html"
        target.write_text(render_error_page(item, base_url, siblings), encoding="utf-8")
        page_url = f"{base_url}/errors/{item['slug']}.html"
        urls.append((page_url, "0.8"))
        llms_lines.append(f"- [{item['code']}] {item['title']}: {page_url}")
        generated += 1

    sitemap_body = "\n".join(
        f"  <url><loc>{u}</loc><lastmod>{LASTMOD_DATE}</lastmod><priority>{p}</priority></url>"
        for u, p in urls
    )
    sitemap_xml = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{sitemap_body}\n"
        "</urlset>\n"
    )
    (out_dir / "sitemap.xml").write_text(sitemap_xml, encoding="utf-8")
    (out_dir / "llms.txt").write_text("\n".join(llms_lines) + "\n", encoding="utf-8")
    return {
        "generated_pages": generated,
        "total_sitemap_urls": len(urls),
        "out_dir": str(out_dir),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Build live P8 pSEO compliance error pages.")
    parser.add_argument(
        "--matrix",
        type=Path,
        default=Path(__file__).with_name("pseo_keyword_matrix.json"),
    )
    parser.add_argument(
        "--out-dir",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "meshforge-wasm-pseo" / "site",
    )
    args = parser.parse_args()
    receipt = build_site(args.matrix, args.out_dir)
    print(json.dumps(receipt, indent=2))


if __name__ == "__main__":
    main()
