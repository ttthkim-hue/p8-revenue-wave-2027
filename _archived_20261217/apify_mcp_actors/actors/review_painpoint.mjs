export const REVIEW_PAINPOINT_MCP_TOOL = {
  name: "review_painpoint_extractor",
  description: "Classify 1-2 star B2B SaaS/App reviews into deterministic churn pain-point categories.",
  payPerEvent: { eventName: "review_classified", unitUsd: 0.002 },
  inputSchema: {
    type: "object",
    required: ["reviews"],
    properties: {
      reviews: {
        type: "array",
        items: {
          type: "object",
          required: ["id", "rating", "text"],
          properties: {
            id: { type: "string" },
            rating: { type: "number" },
            text: { type: "string" }
          }
        }
      }
    }
  }
};

const TAXONOMY = [
  { key: "pricing_shock", kw: ["expensive", "overpriced", "price hike", "billing", "cancel", "refund", "hidden fee"] },
  { key: "support_lag", kw: ["support", "no reply", "ticket", "ignored", "days to respond", "customer service"] },
  { key: "bug_regression", kw: ["crash", "broken", "bug", "error", "unusable", "slow", "freeze"] },
  { key: "missing_feature", kw: ["missing", "lacks", "no api", "cannot export", "no integration"] },
  { key: "onboarding_friction", kw: ["confusing", "steep learning", "setup", "hard to use", "ui"] },
];

export function classifyReviews(reviews) {
  const negative = reviews.filter((r) => Number(r.rating) <= 2);
  const counts = Object.fromEntries(TAXONOMY.map((t) => [t.key, 0]));
  const items = negative.map((r) => {
    const lower = r.text.toLowerCase();
    const matched = TAXONOMY.filter((t) => t.kw.some((k) => lower.includes(k))).map((t) => t.key);
    if (matched.length === 0) matched.push("other");
    for (const m of matched) {
      if (m in counts) counts[m] += 1;
    }
    return { id: r.id, rating: r.rating, categories: matched };
  });
  return {
    schemaVersion: "1.0.0",
    totalInput: reviews.length,
    negativeCount: negative.length,
    categoryCounts: counts,
    items,
    billingEvents: [{ event: "review_classified", count: negative.length }],
  };
}
