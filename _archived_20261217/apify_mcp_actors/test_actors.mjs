import test from "node:test";
import assert from "node:assert/strict";
import { handleMcpRequest } from "./mcp_router.mjs";

test("MCP tools/list exposes 3 pay-per-event actors", () => {
  const res = handleMcpRequest({ id: 1, method: "tools/list" });
  assert.equal(res.result.tools.length, 3);
});

test("saas_pricing_diff_monitor detects price change deterministically", () => {
  const r1 = handleMcpRequest({
    id: 2,
    method: "tools/call",
    params: { name: "saas_pricing_diff_monitor", arguments: { vendor: "Acme", html: "<div>Pro $29/month</div>" } },
  }).result.structuredContent;
  assert.equal(r1.tierCount, 1);
  assert.equal(r1.changed, false);

  const r2 = handleMcpRequest({
    id: 3,
    method: "tools/call",
    params: {
      name: "saas_pricing_diff_monitor",
      arguments: { vendor: "Acme", html: "<div>Pro $49/month</div>", previousHash: r1.snapshotHash },
    },
  }).result.structuredContent;
  assert.equal(r2.changed, true);
  assert.equal(r2.billingEvents.length, 2);
});

test("review_painpoint_extractor filters and classifies negative reviews", () => {
  const out = handleMcpRequest({
    id: 4,
    method: "tools/call",
    params: {
      name: "review_painpoint_extractor",
      arguments: {
        reviews: [
          { id: "1", rating: 5, text: "Great tool!" },
          { id: "2", rating: 1, text: "Too expensive after price hike and support never replied." },
        ],
      },
    },
  }).result.structuredContent;
  assert.equal(out.negativeCount, 1);
  assert.equal(out.categoryCounts.pricing_shock, 1);
  assert.equal(out.categoryCounts.support_lag, 1);
});

test("eu_dpp_gpsr_checker flags missing Battery Passport fields", () => {
  const out = handleMcpRequest({
    id: 5,
    method: "tools/call",
    params: {
      name: "eu_dpp_gpsr_checker",
      arguments: {
        sku: "BAT-18650",
        isBatteryProduct: true,
        listing: {
          manufacturer_name: "K-Cell",
          manufacturer_address: "Seoul",
          eu_responsible_person: "EU Rep GmbH",
          safety_warnings: "Do not puncture",
          batch_or_serial: "B2026-01",
        },
      },
    },
  }).result.structuredContent;
  assert.equal(out.compliant, false);
  assert.ok(out.missingFields.includes("dpp_qr_uri"));
  assert.equal(out.complianceScore, 56);
});
