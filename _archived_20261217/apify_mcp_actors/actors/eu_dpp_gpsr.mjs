export const EU_DPP_GPSR_MCP_TOOL = {
  name: "eu_dpp_gpsr_checker",
  description: "Audit e-commerce product listing against EU Battery Passport (2027-02-18) and EU GPSR fields.",
  payPerEvent: { eventName: "listing_audited", unitUsd: 0.004 },
  inputSchema: {
    type: "object",
    required: ["sku", "listing"],
    properties: {
      sku: { type: "string" },
      isBatteryProduct: { type: "boolean" },
      listing: { type: "object" }
    }
  }
};

export function auditEuListing({ sku, isBatteryProduct = false, listing = {} }) {
  const gpsrRequired = ["manufacturer_name", "manufacturer_address", "eu_responsible_person", "safety_warnings", "batch_or_serial"];
  const dppBatteryRequired = ["dpp_qr_uri", "carbon_footprint_class", "recycled_content_pct", "battery_capacity_wh"];

  const required = isBatteryProduct ? [...gpsrRequired, ...dppBatteryRequired] : gpsrRequired;
  const missing = required.filter((field) => {
    const val = listing[field];
    return val === undefined || val === null || String(val).trim() === "";
  });

  const score = Math.round(((required.length - missing.length) / required.length) * 100);
  return {
    schemaVersion: "1.0.0",
    sku,
    isBatteryProduct,
    compliant: missing.length === 0,
    complianceScore: score,
    missingFields: missing,
    billingEvents: [{ event: "listing_audited", count: 1 }],
  };
}
