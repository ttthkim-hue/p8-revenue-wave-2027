import { PRICING_DIFF_MCP_TOOL, runPricingDiff } from "./actors/saas_pricing_diff.mjs";
import { REVIEW_PAINPOINT_MCP_TOOL, classifyReviews } from "./actors/review_painpoint.mjs";
import { EU_DPP_GPSR_MCP_TOOL, auditEuListing } from "./actors/eu_dpp_gpsr.mjs";

const TOOLS = [PRICING_DIFF_MCP_TOOL, REVIEW_PAINPOINT_MCP_TOOL, EU_DPP_GPSR_MCP_TOOL];

export function handleMcpRequest(req) {
  if (req.method === "tools/list") {
    return { jsonrpc: "2.0", id: req.id ?? 1, result: { tools: TOOLS } };
  }
  if (req.method === "tools/call") {
    const { name, arguments: args } = req.params || {};
    let data;
    if (name === "saas_pricing_diff_monitor") data = runPricingDiff(args);
    else if (name === "review_painpoint_extractor") data = classifyReviews(args.reviews || []);
    else if (name === "eu_dpp_gpsr_checker") data = auditEuListing(args);
    else return { jsonrpc: "2.0", id: req.id ?? 1, error: { code: -32601, message: `Unknown tool: ${name}` } };

    return {
      jsonrpc: "2.0",
      id: req.id ?? 1,
      result: { content: [{ type: "text", text: JSON.stringify(data) }], structuredContent: data },
    };
  }
  return { jsonrpc: "2.0", id: req.id ?? 1, error: { code: -32601, message: "Method not found" } };
}
