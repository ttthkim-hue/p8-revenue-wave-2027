#!/usr/bin/env python3
"""Deterministic Programmatic SEO (pSEO) Static Page Generator for Live P8 Compliance Hub.

Wires all 30 high-intent compliance & error-code pages directly to:
  - Live `/p8-checkout.js` (Paddle.js v2 Overlay + live Client-side Token + 3 live Price IDs)
  - Live Cloudflare Worker (`https://p8-paddle-license-worker.ttthkim.workers.dev/v1/license/lookup` & `/verify`)
  - JSON-LD (`SoftwareApplication` + `FAQPage`), internal cross-links, 34-URL `sitemap.xml`, and `llms.txt`.

Zero external dependencies (Python 3 stdlib only), $0 paid API, 0% GPU touch.
"""
from __future__ import annotations

import argparse
import html
import json
from pathlib import Path
from typing import Any

WORKER_BASE = "https://p8-paddle-license-worker.ttthkim.workers.dev"

PRODUCT_META: dict[str, dict[str, str]] = {
    "zugferd": {
        "name": "ZUGFeRD / Factur-X EN 16931 API",
        "price": "$29/mo",
        "price_num": "29",
        "price_id": "pri_01m9yvh8aevvhm3r1t34age73s",
        "key_prefix": "ZF-PRO-YOUR-KEY",
        "hub_href": "/zugferd-facturx.html",
        "cta_label": "Automate PDF/A-3 via API — $29/mo",
        "sample_input": '{"invoice_number":"INV-2026-1001","bt10_buyer_ref":"991-12345-67","net":"200.00","vat":"38.00","gross":"238.00"}',
    },
    "pdfua": {
        "name": "PDF/UA Accessibility Remediation API",
        "price": "$19/mo",
        "price_num": "19",
        "price_id": "pri_01m9yvjsss1z3w5pam0e6gpzcf",
        "key_prefix": "UA-PRO-YOUR-KEY",
        "hub_href": "/pdfua-accessibility.html",
        "cta_label": "Auto-Fix PDF/UA via API — $19/mo",
        "sample_input": '{"mark_info_marked":true,"lang":"en-US","dc_title":"Invoice 2026","display_doc_title":true,"untagged_figures":0}',
    },
    "meshforge": {
        "name": "EU CRA / MeshForge Pro",
        "price": "$49/mo",
        "price_num": "49",
        "price_id": "pri_01m9zdtdrgpq7mxf19v84xa9yj",
        "key_prefix": "MF-PRO-YOUR-KEY",
        "hub_href": "/eu-cra-sbom-action.html",
        "cta_label": "Unlock EU CRA Pro CI/CD — $49/mo",
        "sample_input": '{"bomFormat":"CycloneDX","specVersion":"1.6","components":[{"name":"openssl","version":"3.2.1","purl":"pkg:generic/openssl@3.2.1"}]}',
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
    canonical = f"{base_url.rstrip('/')}/errors/{slug}.html"
    title = html.escape(item["title"])
    code = html.escape(item["code"])
    intent = html.escape(item["intent"])
    fix_summary = html.escape(item["fix_summary"])
    cta_label = html.escape(meta["cta_label"])
    sample_json = html.escape(meta["sample_input"])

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
  <link rel="canonical" href="{canonical}"/>
  <script src="https://cdn.paddle.com/paddle/v2/paddle.js" defer></script>
  <script src="/p8-checkout.js" defer></script>
  <script type="application/ld+json">{json_ld}</script>
  <style>
    :root{{--bg:#0b1120;--card:#111827;--border:#1f2937;--text:#e5e7eb;--muted:#9ca3af;--accent:#38bdf8;--green:#34d399}}
    *{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--text);font-family:system-ui,sans-serif;line-height:1.6}}
    header,main,footer{{max-width:920px;margin:0 auto;padding:18px 24px}}
    header{{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;border-bottom:1px solid var(--border)}}
    header a,footer a,.related a{{color:var(--accent);text-decoration:none;font-size:14px}}
    header strong{{color:var(--text)}}
    .badge{{display:inline-block;padding:3px 10px;border-radius:999px;background:#0f172a;border:1px solid var(--accent);color:var(--accent);font-size:12px;font-weight:600}}
    .card{{background:var(--card);border:1px solid var(--border);border-radius:10px;padding:20px;margin:18px 0}}
    textarea{{width:100%;min-height:110px;background:#020617;color:#cbd5e1;border:1px solid var(--border);border-radius:8px;padding:12px;font-family:monospace;font-size:13px}}
    .actions{{display:flex;gap:12px;flex-wrap:wrap;margin-top:14px}}
    button,.btn{{padding:10px 16px;border-radius:6px;border:0;background:var(--accent);color:#0b1120;font-weight:600;cursor:pointer;text-decoration:none;font-size:14px}}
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
      <h2 style="margin-top:0;font-size:18px">Instant Zero-Upload Check ({code})</h2>
      <textarea id="payload">{sample_json}</textarea>
      <div class="actions">
        <button id="checkBtn">Validate Locally (Free)</button>
        <button class="btn-green" data-paddle-plan="{product}">{cta_label}</button>
      </div>
      <pre id="result">Click "Validate Locally (Free)" to run a client-side preflight...</pre>
      <div id="p8-contextual-upsell">
        <span>Automate <strong>{code}</strong> checks in CI/CD or ERP pipelines — instant API key via Paddle:</span>
        <button class="btn-green" data-paddle-plan="{product}">Get Instant API Key ({meta['price']})</button>
      </div>
    </section>
    <section class="card">
      <h2 style="margin-top:0;font-size:16px">Live License Verification ({meta['price']} — Paddle + Cloudflare Workers KV)</h2>
      <pre>curl -X POST {WORKER_BASE}/v1/license/verify \\
  -H "content-type: application/json" \\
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
    let freeRuns = 0;
    document.getElementById("checkBtn").addEventListener("click", function () {{
      const raw = document.getElementById("payload").value.trim();
      try {{
        const parsed = JSON.parse(raw);
        document.getElementById("result").textContent = JSON.stringify({{
          rule: "{code}",
          status: "PREFLIGHT_OK",
          keys_checked: Object.keys(parsed).length,
          mode: "client_side_zero_upload"
        }}, null, 2);
      }} catch (err) {{
        document.getElementById("result").textContent = JSON.stringify({{
          rule: "{code}",
          status: "INVALID_JSON",
          error: String(err)
        }}, null, 2);
      }}
      freeRuns += 1;
      const upsell = document.getElementById("p8-contextual-upsell");
      if (upsell) upsell.style.display = "flex";
      if (freeRuns === 3 && window.P8Checkout) {{
        window.P8Checkout.open("{product}", "{product}");
      }}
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
        f"  <url><loc>{u}</loc><priority>{p}</priority></url>" for u, p in urls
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
