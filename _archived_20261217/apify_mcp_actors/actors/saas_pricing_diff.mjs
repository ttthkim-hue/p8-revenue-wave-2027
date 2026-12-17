import crypto from "node:crypto";

export const PRICING_DIFF_MCP_TOOL = {
  name: "saas_pricing_diff_monitor",
  description: "Extract normalized SaaS pricing tiers from HTML/text and compute deterministic diff against baseline.",
  payPerEvent: { eventName: "pricing_snapshot_checked", unitUsd: 0.005 },
  inputSchema: {
    type: "object",
    required: ["vendor", "html"],
    properties: {
      vendor: { type: "string" },
      html: { type: "string" },
      previousHash: { type: "string" }
    }
  }
};

export function extractPricingTiers(html) {
  const clean = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ");
  const text = clean.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const priceMatches = [...text.matchAll(/([$€£]\s?\d+(?:,\d{3})*(?:\.\d{2})?)\s*(?:\/\s*(mo|month|yr|year|seat|user))?/gi)];
  const tiers = priceMatches.map((m, idx) => ({
    index: idx,
    rawPrice: m[1].replace(/\s+/g, ""),
    cadence: (m[2] || "unknown").toLowerCase(),
  }));
  const canonical = JSON.stringify(tiers);
  const snapshotHash = crypto.createHash("sha256").update(canonical).digest("hex");
  return { tiers, snapshotHash };
}

export function runPricingDiff({ vendor, html, previousHash = null }) {
  const { tiers, snapshotHash } = extractPricingTiers(html);
  const changed = previousHash ? previousHash !== snapshotHash : false;
  return {
    schemaVersion: "1.0.0",
    vendor,
    tierCount: tiers.length,
    tiers,
    snapshotHash,
    changed,
    billingEvents: [
      { event: "pricing_snapshot_checked", count: 1 },
      ...(changed ? [{ event: "price_change_detected", count: 1 }] : []),
    ],
  };
}
