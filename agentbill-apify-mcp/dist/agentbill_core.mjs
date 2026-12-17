// ../../../../../../AI-Native/workspaces/AGENTBILL_OSS/src/core/pricingCatalog.ts
var PRICING_CATALOG = [
  // === OpenAI ===
  {
    id: "gpt-4o",
    aliases: ["gpt-4o-2024-08-06", "gpt-4o-2024-11-20", "gpt-4o-latest", "chatgpt-4o-latest"],
    provider: "openai",
    inputPer1M: 2.5,
    outputPer1M: 10,
    cacheReadPer1M: 1.25,
    cacheWritePer1M: 2.5,
    downgradeTarget: "gpt-4o-mini"
  },
  {
    id: "gpt-4o-mini",
    aliases: ["gpt-4o-mini-2024-07-18"],
    provider: "openai",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheReadPer1M: 0.075,
    cacheWritePer1M: 0.15,
    downgradeTarget: null
  },
  {
    id: "gpt-4.1",
    aliases: ["gpt-4.1-2025-04-14"],
    provider: "openai",
    inputPer1M: 2,
    outputPer1M: 8,
    cacheReadPer1M: 0.5,
    cacheWritePer1M: 2,
    downgradeTarget: "gpt-4.1-mini"
  },
  {
    id: "gpt-4.1-mini",
    aliases: ["gpt-4.1-mini-2025-04-14"],
    provider: "openai",
    inputPer1M: 0.4,
    outputPer1M: 1.6,
    cacheReadPer1M: 0.1,
    cacheWritePer1M: 0.4,
    downgradeTarget: "gpt-4.1-nano"
  },
  {
    id: "gpt-4.1-nano",
    aliases: ["gpt-4.1-nano-2025-04-14"],
    provider: "openai",
    inputPer1M: 0.1,
    outputPer1M: 0.4,
    cacheReadPer1M: 0.025,
    cacheWritePer1M: 0.1,
    downgradeTarget: null
  },
  {
    id: "gpt-5",
    aliases: ["gpt-5-2025-08-07", "gpt-5.1", "gpt-5.2", "gpt-5.4"],
    provider: "openai",
    inputPer1M: 2.5,
    outputPer1M: 15,
    cacheReadPer1M: 0.25,
    cacheWritePer1M: 2.5,
    downgradeTarget: "gpt-5-mini"
  },
  {
    id: "gpt-5-mini",
    aliases: ["gpt-5-nano"],
    provider: "openai",
    inputPer1M: 0.25,
    outputPer1M: 2,
    cacheReadPer1M: 0.025,
    cacheWritePer1M: 0.25,
    downgradeTarget: null
  },
  {
    id: "o1",
    aliases: ["o1-2024-12-17", "o1-preview"],
    provider: "openai",
    inputPer1M: 15,
    outputPer1M: 60,
    cacheReadPer1M: 7.5,
    cacheWritePer1M: 15,
    downgradeTarget: "o4-mini"
  },
  {
    id: "o3",
    aliases: ["o3-2025-04-16"],
    provider: "openai",
    inputPer1M: 2,
    outputPer1M: 8,
    cacheReadPer1M: 0.5,
    cacheWritePer1M: 2,
    downgradeTarget: "o4-mini"
  },
  {
    id: "o3-mini",
    aliases: ["o3-mini-2025-01-31"],
    provider: "openai",
    inputPer1M: 1.1,
    outputPer1M: 4.4,
    cacheReadPer1M: 0.55,
    cacheWritePer1M: 1.1,
    downgradeTarget: "gpt-4.1-mini"
  },
  {
    id: "o4-mini",
    aliases: ["o4-mini-2025-04-16"],
    provider: "openai",
    inputPer1M: 1.1,
    outputPer1M: 4.4,
    cacheReadPer1M: 0.275,
    cacheWritePer1M: 1.1,
    downgradeTarget: "gpt-4.1-mini"
  },
  {
    id: "gpt-4-turbo",
    aliases: ["gpt-4-turbo-preview", "gpt-4-0125-preview", "gpt-4-1106-preview"],
    provider: "openai",
    inputPer1M: 10,
    outputPer1M: 30,
    cacheReadPer1M: 10,
    cacheWritePer1M: 10,
    downgradeTarget: "gpt-4.1"
  },
  {
    id: "text-embedding-3-large",
    aliases: ["text-embedding-3-small"],
    provider: "openai",
    inputPer1M: 0.13,
    outputPer1M: 0,
    cacheReadPer1M: 0.13,
    cacheWritePer1M: 0.13,
    downgradeTarget: null
  },
  // === Anthropic ===
  {
    id: "claude-opus-4",
    aliases: ["claude-4-opus", "claude-opus-4-20250514", "claude-opus-4.5", "claude-3-opus-20240229", "claude-3-opus"],
    provider: "anthropic",
    inputPer1M: 15,
    outputPer1M: 75,
    cacheReadPer1M: 1.5,
    cacheWritePer1M: 18.75,
    downgradeTarget: "claude-sonnet-4"
  },
  {
    id: "claude-sonnet-4",
    aliases: [
      "claude-4-sonnet",
      "claude-sonnet-4-20250514",
      "claude-sonnet-4.5",
      "claude-3-7-sonnet",
      "claude-3-7-sonnet-20250219",
      "claude-3-5-sonnet",
      "claude-3-5-sonnet-20241022",
      "claude-3-5-sonnet-20240620",
      "anthropic.claude-3-5-sonnet-20241022-v2:0"
    ],
    provider: "anthropic",
    inputPer1M: 3,
    outputPer1M: 15,
    cacheReadPer1M: 0.3,
    cacheWritePer1M: 3.75,
    downgradeTarget: "claude-3-5-haiku"
  },
  {
    id: "claude-3-5-haiku",
    aliases: ["claude-3-5-haiku-20241022", "claude-haiku-4.5", "claude-3-haiku", "claude-3-haiku-20240307"],
    provider: "anthropic",
    inputPer1M: 0.8,
    outputPer1M: 4,
    cacheReadPer1M: 0.08,
    cacheWritePer1M: 1,
    downgradeTarget: null
  },
  // === Google Gemini ===
  {
    id: "gemini-2.5-pro",
    aliases: ["gemini-2.5-pro-preview", "gemini-1.5-pro", "gemini-3-pro"],
    provider: "google",
    inputPer1M: 1.25,
    outputPer1M: 10,
    cacheReadPer1M: 0.3125,
    cacheWritePer1M: 1.25,
    downgradeTarget: "gemini-2.5-flash"
  },
  {
    id: "gemini-2.5-flash",
    aliases: ["gemini-2.5-flash-preview", "gemini-2.0-flash", "gemini-3-flash", "gemini-1.5-flash"],
    provider: "google",
    inputPer1M: 0.3,
    outputPer1M: 2.5,
    cacheReadPer1M: 0.075,
    cacheWritePer1M: 0.3,
    downgradeTarget: "gemini-2.5-flash-lite"
  },
  {
    id: "gemini-2.5-flash-lite",
    aliases: ["gemini-2.0-flash-lite"],
    provider: "google",
    inputPer1M: 0.1,
    outputPer1M: 0.4,
    cacheReadPer1M: 0.025,
    cacheWritePer1M: 0.1,
    downgradeTarget: null
  },
  // === AWS Bedrock ===
  {
    id: "bedrock-claude-sonnet",
    aliases: ["us.anthropic.claude-3-7-sonnet", "anthropic.claude-3-5-sonnet", "amazon-bedrock-claude-sonnet"],
    provider: "aws_bedrock",
    inputPer1M: 3,
    outputPer1M: 15,
    cacheReadPer1M: 0.3,
    cacheWritePer1M: 3.75,
    downgradeTarget: "bedrock-nova-pro"
  },
  {
    id: "bedrock-nova-pro",
    aliases: ["amazon.nova-pro-v1:0", "nova-pro"],
    provider: "aws_bedrock",
    inputPer1M: 0.8,
    outputPer1M: 3.2,
    cacheReadPer1M: 0.2,
    cacheWritePer1M: 0.8,
    downgradeTarget: "bedrock-nova-lite"
  },
  {
    id: "bedrock-nova-lite",
    aliases: ["amazon.nova-lite-v1:0", "nova-lite"],
    provider: "aws_bedrock",
    inputPer1M: 0.06,
    outputPer1M: 0.24,
    cacheReadPer1M: 0.015,
    cacheWritePer1M: 0.06,
    downgradeTarget: null
  },
  // === DeepSeek, xAI, Mistral ===
  {
    id: "deepseek-r1",
    aliases: ["deepseek-reasoner"],
    provider: "deepseek",
    inputPer1M: 0.55,
    outputPer1M: 2.19,
    cacheReadPer1M: 0.14,
    cacheWritePer1M: 0.55,
    downgradeTarget: "deepseek-chat"
  },
  {
    id: "deepseek-chat",
    aliases: ["deepseek-v3"],
    provider: "deepseek",
    inputPer1M: 0.27,
    outputPer1M: 1.1,
    cacheReadPer1M: 0.07,
    cacheWritePer1M: 0.27,
    downgradeTarget: null
  },
  {
    id: "grok-3",
    aliases: ["grok-2", "grok-3-beta"],
    provider: "xai",
    inputPer1M: 3,
    outputPer1M: 15,
    cacheReadPer1M: 0.75,
    cacheWritePer1M: 3,
    downgradeTarget: "grok-3-mini"
  },
  {
    id: "grok-3-mini",
    aliases: ["grok-3-mini-beta"],
    provider: "xai",
    inputPer1M: 0.3,
    outputPer1M: 0.5,
    cacheReadPer1M: 0.075,
    cacheWritePer1M: 0.3,
    downgradeTarget: null
  },
  {
    id: "mistral-large",
    aliases: ["mistral-large-latest", "mistral-large-2411"],
    provider: "mistral",
    inputPer1M: 2,
    outputPer1M: 6,
    cacheReadPer1M: 2,
    cacheWritePer1M: 2,
    downgradeTarget: "mistral-small"
  },
  {
    id: "mistral-small",
    aliases: ["mistral-small-latest"],
    provider: "mistral",
    inputPer1M: 0.1,
    outputPer1M: 0.3,
    cacheReadPer1M: 0.1,
    cacheWritePer1M: 0.1,
    downgradeTarget: null
  }
];
function resolveModelPricing(rawModel, rawProvider) {
  const m = rawModel.trim().toLowerCase();
  const p = (rawProvider || "").trim().toLowerCase();
  for (const entry of PRICING_CATALOG) {
    if (entry.id === m || entry.aliases.some((a) => a.toLowerCase() === m)) {
      return entry;
    }
  }
  const sorted = [...PRICING_CATALOG].sort((a, b) => b.id.length - a.id.length);
  for (const entry of sorted) {
    if (m.includes(entry.id) || entry.aliases.some((a) => m.includes(a.toLowerCase()))) {
      return entry;
    }
  }
  if (m.includes("sonnet")) return PRICING_CATALOG.find((x) => x.id === "claude-sonnet-4") || null;
  if (m.includes("opus")) return PRICING_CATALOG.find((x) => x.id === "claude-opus-4") || null;
  if (m.includes("haiku")) return PRICING_CATALOG.find((x) => x.id === "claude-3-5-haiku") || null;
  if (m.includes("gemini") && m.includes("pro")) return PRICING_CATALOG.find((x) => x.id === "gemini-2.5-pro") || null;
  if (m.includes("gemini") && m.includes("flash")) return PRICING_CATALOG.find((x) => x.id === "gemini-2.5-flash") || null;
  if (p.includes("openai") && m.includes("mini")) return PRICING_CATALOG.find((x) => x.id === "gpt-4o-mini") || null;
  if (p.includes("openai") && m.includes("gpt-4")) return PRICING_CATALOG.find((x) => x.id === "gpt-4o") || null;
  return null;
}
function inferProvider(rawProvider, rawModel) {
  const p = (rawProvider || "").toLowerCase();
  const m = rawModel.toLowerCase();
  if (p.includes("bedrock") || p.includes("aws") || m.includes("bedrock") || m.includes("amazon.nova")) {
    return "aws_bedrock";
  }
  if (p.includes("openai") || m.startsWith("gpt-") || m.startsWith("o1") || m.startsWith("o3") || m.startsWith("o4") || m.includes("text-embedding")) {
    return "openai";
  }
  if (p.includes("anthropic") || m.includes("claude")) {
    return "anthropic";
  }
  if (p.includes("google") || p.includes("gcp") || p.includes("vertex") || m.includes("gemini")) {
    return "google";
  }
  if (p.includes("deepseek") || m.includes("deepseek")) {
    return "deepseek";
  }
  if (p.includes("xai") || m.includes("grok")) {
    return "xai";
  }
  if (p.includes("mistral") || m.includes("mistral")) {
    return "mistral";
  }
  return "unknown";
}
function computeTokenCostUsd(pricing, inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens) {
  if (!pricing) return 0;
  const cost = Math.max(0, inputTokens) / 1e6 * pricing.inputPer1M + Math.max(0, outputTokens) / 1e6 * pricing.outputPer1M + Math.max(0, cacheReadTokens) / 1e6 * pricing.cacheReadPer1M + Math.max(0, cacheWriteTokens) / 1e6 * pricing.cacheWritePer1M;
  return Math.round(cost * 1e6) / 1e6;
}

// ../../../../../../AI-Native/workspaces/AGENTBILL_OSS/src/core/parsers.ts
function parseCsvRows(rawText) {
  const text = rawText.replace(/^\uFEFF/, "").trim();
  if (!text) return { headers: [], rows: [] };
  const matrix = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\r") {
      if (text[i + 1] !== "\n") {
        row.push(field.trim());
        matrix.push(row);
        row = [];
        field = "";
      }
    } else if (ch === "\n") {
      row.push(field.trim());
      matrix.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    matrix.push(row);
  }
  const nonEmpty = matrix.filter((r) => r.some((cell) => cell.length > 0));
  if (nonEmpty.length < 2) return { headers: nonEmpty[0] || [], rows: [] };
  const headers = nonEmpty[0].map((h) => h.trim());
  const rows = [];
  for (let r = 1; r < nonEmpty.length; r++) {
    const obj = {};
    for (let c = 0; c < headers.length; c++) {
      obj[headers[c]] = nonEmpty[r][c] ?? "";
    }
    rows.push(obj);
  }
  return { headers, rows };
}
function pickField(row, candidates) {
  const lowerMap = /* @__PURE__ */ new Map();
  for (const [k, v] of Object.entries(row)) {
    lowerMap.set(k.toLowerCase().trim(), v);
  }
  for (const key of candidates) {
    const hit = lowerMap.get(key.toLowerCase());
    if (hit !== void 0 && hit.trim() !== "") return hit.trim();
  }
  return "";
}
function parseNumber(val) {
  if (!val) return 0;
  const cleaned = val.replace(/[$,\s]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}
function parseNullableNumber(val) {
  if (!val || val.trim() === "") return null;
  const cleaned = val.replace(/[$,\s]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}
function normalizeTimestamp(raw) {
  const cleaned = raw.trim();
  if (!cleaned) {
    const fallback = "2026-11-01T00:00:00Z";
    return { iso: fallback, date: "2026-11-01", hourBucket: "2026-11-01 00:00" };
  }
  if (/^\d{10}$/.test(cleaned)) {
    const d2 = new Date(Number(cleaned) * 1e3);
    const iso = d2.toISOString();
    return { iso, date: iso.slice(0, 10), hourBucket: `${iso.slice(0, 10)} ${iso.slice(11, 13)}:00` };
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
    return { iso: `${cleaned}T00:00:00Z`, date: cleaned, hourBucket: `${cleaned} 00:00` };
  }
  const d = new Date(cleaned);
  if (!Number.isNaN(d.getTime())) {
    const iso = d.toISOString();
    return { iso, date: iso.slice(0, 10), hourBucket: `${iso.slice(0, 10)} ${iso.slice(11, 13)}:00` };
  }
  const m = cleaned.match(/(\d{4}-\d{2}-\d{2})/);
  if (m) {
    return { iso: `${m[1]}T00:00:00Z`, date: m[1], hourBucket: `${m[1]} 00:00` };
  }
  return { iso: "2026-11-01T00:00:00Z", date: "2026-11-01", hourBucket: "2026-11-01 00:00" };
}
function detectCsvFormat(headers) {
  const h = headers.map((x) => x.toLowerCase()).join("|");
  if (h.includes("n_context_tokens_total") || h.includes("snapshot_id") || h.includes("organization_id") || h.includes("line_item")) {
    return "openai_csv";
  }
  if (h.includes("cache_creation_input_tokens") || h.includes("workspace") || h.includes("anthropic")) {
    return "anthropic_csv";
  }
  if (h.includes("sku description") || h.includes("usage start time") || h.includes("project name")) {
    return "gcp_gemini_csv";
  }
  if (h.includes("lineitem/unblendedcost") || h.includes("lineitem/usagestartdate")) {
    return "aws_bedrock_csv";
  }
  return "generic_csv";
}
function parseCsvUsage(rawCsv, sourceFile = "upload.csv") {
  const { headers, rows } = parseCsvRows(rawCsv);
  const format = detectCsvFormat(headers);
  const records = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const tsRaw = pickField(r, [
      "timestamp",
      "start_time",
      "date",
      "usage_date",
      "usage start time",
      "lineitem/usagestartdate",
      "created_at",
      "time"
    ]);
    const modelRaw = pickField(r, [
      "model",
      "snapshot_id",
      "line_item",
      "sku description",
      "product/model",
      "model_id",
      "engine"
    ]);
    const providerRaw = pickField(r, ["provider", "vendor", "service", "service description", "product/productname"]);
    const clientRaw = pickField(r, [
      "client",
      "client_id",
      "client_name",
      "project",
      "project_id",
      "project_name",
      "project name",
      "workspace",
      "resourcetags/user:client",
      "customer",
      "tenant"
    ]);
    const apiKeyRaw = pickField(r, ["api_key", "api_key_name", "api_key_id", "key_name", "key_id"]);
    const inputTokens = parseNumber(
      pickField(r, ["input_tokens", "n_context_tokens_total", "prompt_tokens", "uncached_input_tokens"])
    );
    const outputTokens = parseNumber(
      pickField(r, ["output_tokens", "n_generated_tokens_total", "completion_tokens"])
    );
    const cacheReadTokens = parseNumber(
      pickField(r, ["cache_read_tokens", "cache_read_input_tokens", "n_cached_context_tokens_total", "cached_tokens"])
    );
    const cacheWriteTokens = parseNumber(
      pickField(r, ["cache_write_tokens", "cache_creation_input_tokens", "cache_write_input_tokens"])
    );
    const requests = Math.max(
      1,
      Math.round(parseNumber(pickField(r, ["requests", "n_requests", "num_requests", "calls", "count"])) || 1)
    );
    const billedUsd = parseNullableNumber(
      pickField(r, [
        "cost_usd",
        "cost_in_usd",
        "billed_usd",
        "billed",
        "cost",
        "cost ($)",
        "amount",
        "amount_usd",
        "total_cost",
        "spend",
        "lineitem/unblendedcost",
        "usd"
      ])
    );
    if (!modelRaw && billedUsd === null && inputTokens === 0 && outputTokens === 0) {
      continue;
    }
    const model = modelRaw || "unknown-model";
    const pricing = resolveModelPricing(model, providerRaw);
    const provider = pricing?.provider || inferProvider(providerRaw, model);
    const recalculatedUsd = computeTokenCostUsd(
      pricing,
      inputTokens,
      outputTokens,
      cacheReadTokens,
      cacheWriteTokens
    );
    const effectiveUsd = billedUsd !== null ? billedUsd : recalculatedUsd;
    const deltaUsd = billedUsd !== null && recalculatedUsd > 0 ? Math.round((billedUsd - recalculatedUsd) * 1e6) / 1e6 : 0;
    const { iso, date, hourBucket } = normalizeTimestamp(tsRaw);
    records.push({
      id: `${sourceFile}#${i + 1}`,
      timestamp: iso,
      date,
      hourBucket,
      provider,
      model,
      normalizedModel: pricing?.id || model.toLowerCase(),
      client: clientRaw || apiKeyRaw || "default-workspace",
      apiKey: apiKeyRaw || clientRaw || "default-key",
      requests,
      inputTokens,
      outputTokens,
      cacheReadTokens,
      cacheWriteTokens,
      billedUsd,
      recalculatedUsd,
      effectiveUsd,
      deltaUsd,
      sourceFile,
      sourceFormat: format
    });
  }
  return { format, records };
}
function parseJsonUsage(rawJson, sourceFile = "upload.json") {
  const trimmed = rawJson.trim();
  let items = [];
  if (!trimmed) return { format: "json_logs", records: [] };
  let parsedWhole = null;
  let parsedAsSingle = false;
  try {
    parsedWhole = JSON.parse(trimmed);
    parsedAsSingle = true;
  } catch {
    parsedAsSingle = false;
  }
  if (parsedAsSingle) {
    if (Array.isArray(parsedWhole)) {
      items = parsedWhole;
    } else if (parsedWhole && typeof parsedWhole === "object") {
      const obj = parsedWhole;
      if (Array.isArray(obj.data)) items = obj.data;
      else if (Array.isArray(obj.records)) items = obj.records;
      else if (Array.isArray(obj.usage)) items = obj.usage;
      else items = [obj];
    }
  } else {
    for (const line of trimmed.split(/\r?\n/)) {
      const l = line.trim();
      if (!l) continue;
      items.push(JSON.parse(l));
    }
  }
  const records = [];
  for (let i = 0; i < items.length; i++) {
    const obj = items[i];
    const strRow = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v !== null && v !== void 0 && typeof v !== "object") {
        strRow[k] = String(v);
      }
    }
    const tsRaw = pickField(strRow, ["timestamp", "date", "start_time", "created_at"]);
    const modelRaw = pickField(strRow, ["model", "snapshot_id", "model_id"]) || "unknown-model";
    const providerRaw = pickField(strRow, ["provider", "vendor"]);
    const clientRaw = pickField(strRow, ["client", "client_id", "project", "project_id", "workspace"]);
    const apiKeyRaw = pickField(strRow, ["api_key", "api_key_name", "key_id"]);
    const inputTokens = parseNumber(pickField(strRow, ["input_tokens", "prompt_tokens"]));
    const outputTokens = parseNumber(pickField(strRow, ["output_tokens", "completion_tokens"]));
    const cacheReadTokens = parseNumber(pickField(strRow, ["cache_read_tokens", "cached_tokens"]));
    const cacheWriteTokens = parseNumber(pickField(strRow, ["cache_write_tokens", "cache_creation_input_tokens"]));
    const requests = Math.max(1, Math.round(parseNumber(pickField(strRow, ["requests", "calls"])) || 1));
    const billedUsd = parseNullableNumber(pickField(strRow, ["cost_usd", "billed_usd", "cost", "amount", "spend", "total_cost"]));
    const pricing = resolveModelPricing(modelRaw, providerRaw);
    const provider = pricing?.provider || inferProvider(providerRaw, modelRaw);
    const recalculatedUsd = computeTokenCostUsd(pricing, inputTokens, outputTokens, cacheReadTokens, cacheWriteTokens);
    const effectiveUsd = billedUsd !== null ? billedUsd : recalculatedUsd;
    const deltaUsd = billedUsd !== null && recalculatedUsd > 0 ? Math.round((billedUsd - recalculatedUsd) * 1e6) / 1e6 : 0;
    const { iso, date, hourBucket } = normalizeTimestamp(tsRaw);
    records.push({
      id: `${sourceFile}#${i + 1}`,
      timestamp: iso,
      date,
      hourBucket,
      provider,
      model: modelRaw,
      normalizedModel: pricing?.id || modelRaw.toLowerCase(),
      client: clientRaw || apiKeyRaw || "default-workspace",
      apiKey: apiKeyRaw || clientRaw || "default-key",
      requests,
      inputTokens,
      outputTokens,
      cacheReadTokens,
      cacheWriteTokens,
      billedUsd,
      recalculatedUsd,
      effectiveUsd,
      deltaUsd,
      sourceFile,
      sourceFormat: "json_logs"
    });
  }
  return { format: "json_logs", records };
}
function parseInvoicePdfText(extractedText, sourceFile = "invoice.pdf") {
  const lines = extractedText.split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter((l) => l.length > 0);
  let defaultDate = "2026-11-30";
  const isoMatch = extractedText.match(/(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) {
    defaultDate = isoMatch[1];
  } else {
    const monMatch = extractedText.match(
      /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{1,2}),?\s+(\d{4})/i
    );
    if (monMatch) {
      const parsed = /* @__PURE__ */ new Date(`${monMatch[1]} ${monMatch[2]}, ${monMatch[3]} UTC`);
      if (!Number.isNaN(parsed.getTime())) defaultDate = parsed.toISOString().slice(0, 10);
    }
  }
  const lowerFull = extractedText.toLowerCase();
  const docProvider = lowerFull.includes("anthropic") ? "anthropic" : lowerFull.includes("amazon web services") || lowerFull.includes("bedrock") ? "aws_bedrock" : lowerFull.includes("google cloud") || lowerFull.includes("gemini") ? "google" : lowerFull.includes("openai") ? "openai" : "";
  const modelRegex = /(gpt-5(?:-mini|-nano)?|gpt-4\.1(?:-mini|-nano)?|gpt-4o(?:-mini)?|gpt-4-turbo|o1(?:-preview)?|o3(?:-mini)?|o4-mini|claude-[a-z0-9.-]+|gemini-[a-z0-9.-]+|deepseek-[a-z0-9.-]+|grok-[a-z0-9.-]+|mistral-[a-z0-9.-]+|nova-(?:pro|lite)|text-embedding-3-(?:large|small))/i;
  const usdRegex = /\$\s*([0-9]{1,3}(?:,[0-9]{3})+(?:\.[0-9]{1,4})?|[0-9]+(?:\.[0-9]{1,4})?)/g;
  const records = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^(subtotal|total|amount due|tax|balance due|invoice total)/i.test(line)) continue;
    const mMatch = line.match(modelRegex);
    const amounts = [...line.matchAll(usdRegex)].map((m) => parseNumber(m[1]));
    if (!mMatch && amounts.length === 0) continue;
    if (!mMatch) continue;
    const billedUsd = amounts.length > 0 ? amounts[amounts.length - 1] : null;
    if (billedUsd === null || billedUsd <= 0) continue;
    const lineDateMatch = line.match(/(\d{4}-\d{2}-\d{2})/);
    const date = lineDateMatch ? lineDateMatch[1] : defaultDate;
    const model = mMatch[1];
    const pricing = resolveModelPricing(model, docProvider);
    const provider = pricing?.provider || inferProvider(docProvider, model);
    let inputTokens = 0;
    let outputTokens = 0;
    const tokM = line.match(/([0-9,.]+)\s*([MK])?\s*(?:input|prompt)?\s*tokens?/i);
    if (tokM) {
      const base = parseNumber(tokM[1]);
      const mult = tokM[2]?.toUpperCase() === "M" ? 1e6 : tokM[2]?.toUpperCase() === "K" ? 1e3 : 1;
      inputTokens = Math.round(base * mult * 0.75);
      outputTokens = Math.round(base * mult * 0.25);
    }
    const recalculatedUsd = computeTokenCostUsd(pricing, inputTokens, outputTokens, 0, 0);
    records.push({
      id: `${sourceFile}#L${i + 1}`,
      timestamp: `${date}T12:00:00Z`,
      date,
      hourBucket: `${date} 12:00`,
      provider,
      model,
      normalizedModel: pricing?.id || model.toLowerCase(),
      client: "pdf-statement",
      apiKey: "pdf-invoice",
      requests: 1,
      inputTokens,
      outputTokens,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
      billedUsd,
      recalculatedUsd,
      effectiveUsd: billedUsd,
      deltaUsd: recalculatedUsd > 0 ? Math.round((billedUsd - recalculatedUsd) * 1e6) / 1e6 : 0,
      sourceFile,
      sourceFormat: "pdf_invoice"
    });
  }
  return { format: "pdf_invoice", records };
}
var SAMPLE_INCIDENT_CSV = `timestamp,provider,model,client,api_key_name,requests,input_tokens,output_tokens,cache_read_tokens,cache_write_tokens,cost_usd
2026-11-01T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1420,4200000,680000,120000,0,17.45
2026-11-02T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1380,4050000,640000,110000,0,16.66
2026-11-03T10:00:00Z,anthropic,claude-sonnet-4,acme-rag-agent,prod-rag-key,890,3200000,510000,400000,50000,17.56
2026-11-04T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1510,4400000,710000,150000,0,18.29
2026-11-05T10:00:00Z,google,gemini-2.5-pro,acme-doc-parser,prod-gcp-key,640,5100000,420000,0,0,10.58
2026-11-06T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1490,4320000,695000,130000,0,17.91
2026-11-07T10:00:00Z,anthropic,claude-sonnet-4,acme-rag-agent,prod-rag-key,910,3350000,540000,420000,40000,18.43
2026-11-08T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1440,4180000,660000,140000,0,17.23
2026-11-09T10:00:00Z,openai,gpt-4o-mini,acme-classifier,prod-mini-key,8400,6200000,980000,300000,0,1.54
2026-11-10T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1530,4460000,720000,120000,0,18.50
2026-11-11T10:00:00Z,anthropic,claude-sonnet-4,acme-rag-agent,prod-rag-key,930,3420000,530000,410000,35000,18.46
2026-11-12T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1470,4250000,670000,125000,0,17.48
2026-11-13T10:00:00Z,google,gemini-2.5-pro,acme-doc-parser,prod-gcp-key,670,5300000,450000,0,0,11.13
2026-11-14T03:00:00Z,openai,gpt-4o,n8n-webhook-worker,n8n-prod-loop-key,48200,312000000,58400000,0,0,1398.50
2026-11-14T15:00:00Z,anthropic,claude-opus-4,n8n-webhook-worker,n8n-fallback-key,6100,28500000,8200000,0,0,1042.50
2026-11-15T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1610,4680000,750000,140000,0,19.38
2026-11-16T10:00:00Z,anthropic,claude-sonnet-4,acme-rag-agent,prod-rag-key,880,3180000,505000,390000,42000,17.39
2026-11-17T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1520,4410000,705000,130000,0,18.24
2026-11-18T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1495,4350000,690000,135000,0,17.94
2026-11-19T10:00:00Z,google,gemini-2.5-pro,acme-doc-parser,prod-gcp-key,690,5450000,460000,0,0,11.41
2026-11-20T10:00:00Z,openai,gpt-4o,acme-support-bot,prod-acme-key,1550,4520000,725000,145000,0,18.73
2026-11-21T10:00:00Z,anthropic,claude-sonnet-4,acme-rag-agent,prod-rag-key,940,3480000,555000,430000,45000,19.06`;
var SAMPLE_AGENCY_CSV = `timestamp,provider,model,client,api_key_name,requests,input_tokens,output_tokens,cache_read_tokens,cache_write_tokens,cost_usd
2026-11-02T09:00:00Z,openai,gpt-4o,Nordic Skin Co.,key-nordic-cs,6400,28500000,4800000,2100000,0,121.88
2026-11-10T09:00:00Z,anthropic,claude-sonnet-4,Nordic Skin Co.,key-nordic-copy,2100,14200000,3100000,1800000,250000,90.58
2026-11-18T09:00:00Z,openai,gpt-4o-mini,Nordic Skin Co.,key-nordic-tag,34000,42000000,6400000,5000000,0,10.52
2026-11-04T11:00:00Z,anthropic,claude-sonnet-4,Apex Legal Ops,key-apex-doc,5200,48000000,9200000,8500000,900000,287.93
2026-11-15T11:00:00Z,openai,o3,Apex Legal Ops,key-apex-reason,1150,12400000,4800000,1200000,0,63.80
2026-11-06T14:00:00Z,google,gemini-2.5-pro,K-Commerce Hub,key-kcom-catalog,9800,65000000,8400000,4000000,0,166.50
2026-11-19T14:00:00Z,google,gemini-2.5-flash,K-Commerce Hub,key-kcom-ocr,29000,88000000,12500000,9500000,0,58.36
2026-11-08T16:00:00Z,openai,gpt-4.1,Velo Logistics AI,key-velo-route,7300,36000000,5900000,3200000,0,120.80
2026-11-22T16:00:00Z,anthropic,claude-3-5-haiku,Velo Logistics AI,key-velo-dispatch,18500,31000000,7200000,4500000,300000,54.26`;

// ../../../../../../AI-Native/workspaces/AGENTBILL_OSS/src/core/pdfParser.ts
async function extractTextFromPdfBytes(bytes) {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  if (typeof window !== "undefined" && pdfjs.GlobalWorkerOptions) {
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    pdfjs.GlobalWorkerOptions.workerSrc = `${base}/pdf.worker.min.mjs`;
  }
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(bytes),
    useWorkerFetch: false,
    isEvalSupported: false,
    disableFontFace: true,
    verbosity: 0
  });
  const pdf = await loadingTask.promise;
  try {
    const pageTexts = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const linesByY = /* @__PURE__ */ new Map();
      for (const item of content.items) {
        if (!("str" in item) || !item.str.trim()) continue;
        const transform = item.transform;
        const x = transform[4] ?? 0;
        const y = Math.round((transform[5] ?? 0) / 3) * 3;
        const arr = linesByY.get(y) || [];
        arr.push({ x, str: item.str });
        linesByY.set(y, arr);
      }
      const sortedYs = [...linesByY.keys()].sort((a, b) => b - a);
      const lines = sortedYs.map(
        (y) => (linesByY.get(y) || []).sort((a, b) => a.x - b.x).map((c) => c.str).join(" ")
      );
      pageTexts.push(lines.join("\n"));
    }
    return pageTexts.join("\n\n");
  } finally {
    await pdf.destroy();
  }
}

// ../../../../../../AI-Native/workspaces/AGENTBILL_OSS/src/core/forensicsEngine.ts
function round2(n) {
  return Math.round(n * 100) / 100;
}
function round4(n) {
  return Math.round(n * 1e4) / 1e4;
}
function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}
function computeAuditDigest(records) {
  let h1 = 2166136261;
  let h2 = 2654435769;
  for (const r of records) {
    const s = `${r.timestamp}|${r.provider}|${r.model}|${r.client}|${r.inputTokens}|${r.outputTokens}|${r.effectiveUsd}`;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 ^= c;
      h1 = Math.imul(h1, 16777619);
      h2 ^= c + i;
      h2 = Math.imul(h2, 2246822507);
    }
  }
  const hex1 = (h1 >>> 0).toString(16).padStart(8, "0");
  const hex2 = (h2 >>> 0).toString(16).padStart(8, "0");
  return `AB-${hex1}${hex2}`.toUpperCase();
}
function analyzeBillingForensics(records, sourceFiles, zThreshold = 3.5) {
  const sorted = [...records].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  const byDate = /* @__PURE__ */ new Map();
  for (const rec of sorted) {
    const bucket = byDate.get(rec.date) || [];
    bucket.push(rec);
    byDate.set(rec.date, bucket);
  }
  const dates = [...byDate.keys()].sort();
  const rawDailyTotals = dates.map(
    (d) => (byDate.get(d) || []).reduce((sum, r) => sum + r.effectiveUsd, 0)
  );
  const med = median(rawDailyTotals);
  const absDevs = rawDailyTotals.map((v) => Math.abs(v - med));
  const mad = median(absDevs);
  const effectiveScale = mad > 0.01 ? mad / 0.6745 : Math.max(med * 0.25, 1);
  const dailySeries = [];
  const incidents = [];
  for (let i = 0; i < dates.length; i++) {
    const date = dates[i];
    const dayRecs = byDate.get(date) || [];
    const spendUsd = round4(dayRecs.reduce((s, r) => s + r.effectiveUsd, 0));
    const requests = dayRecs.reduce((s, r) => s + r.requests, 0);
    const inputTokens = dayRecs.reduce((s, r) => s + r.inputTokens, 0);
    const outputTokens = dayRecs.reduce((s, r) => s + r.outputTokens, 0);
    const cacheReadTokens = dayRecs.reduce((s, r) => s + r.cacheReadTokens, 0);
    const zScore = dates.length >= 3 ? round2((spendUsd - med) / effectiveScale) : 0;
    const isAnomaly = dates.length >= 3 && zScore >= zThreshold && spendUsd > med * 2 && spendUsd - med >= 5;
    const excessUsd = isAnomaly ? round2(Math.max(0, spendUsd - med)) : 0;
    const modelSpend = /* @__PURE__ */ new Map();
    const clientSpend = /* @__PURE__ */ new Map();
    const keySpend = /* @__PURE__ */ new Map();
    const providerSpend = /* @__PURE__ */ new Map();
    for (const r of dayRecs) {
      modelSpend.set(r.normalizedModel, (modelSpend.get(r.normalizedModel) || 0) + r.effectiveUsd);
      clientSpend.set(r.client, (clientSpend.get(r.client) || 0) + r.effectiveUsd);
      keySpend.set(r.apiKey, (keySpend.get(r.apiKey) || 0) + r.effectiveUsd);
      providerSpend.set(r.provider, (providerSpend.get(r.provider) || 0) + r.effectiveUsd);
    }
    const topModel = [...modelSpend.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "unknown";
    const topClient = [...clientSpend.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "default";
    const topApiKey = [...keySpend.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "default";
    const topProvider = [...providerSpend.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "unknown";
    dailySeries.push({
      date,
      spendUsd: round2(spendUsd),
      requests,
      inputTokens,
      outputTokens,
      cacheReadTokens,
      zScore,
      isAnomaly,
      expectedBaselineUsd: round2(med),
      excessUsd,
      topModel,
      topClient
    });
    if (isAnomaly) {
      const medianReqs = median(dates.map((d) => (byDate.get(d) || []).reduce((s, r) => s + r.requests, 0)));
      const dayCacheRate = inputTokens + cacheReadTokens > 0 ? cacheReadTokens / (inputTokens + cacheReadTokens) : 0;
      let rootCause = "UNEXPECTED_SPIKE";
      let title = `Abnormal Daily Spend Spike (${date})`;
      let recommendedFix = "Enforce an hourly USD circuit breaker per API key and review webhook retry logic.";
      if (requests >= Math.max(medianReqs * 4, 5e3)) {
        rootCause = "RUNAWAY_AGENT_LOOP";
        title = `Runaway Agent / Retry Loop Detected on ${topClient}`;
        recommendedFix = `Apply a hard circuit breaker on key "${topApiKey}" (max $25/hr, max 10 retries) and deduplicate webhook payloads.`;
      } else if (dayCacheRate < 0.05 && inputTokens > 2e7) {
        rootCause = "CACHE_MISS_STORM";
        title = `Prompt Cache Miss Storm on ${topModel}`;
        recommendedFix = "Pin static system prompts and tool schemas at prefix start to achieve 60-90% cache read discounts.";
      } else if (topModel.includes("opus") || topModel.includes("o1") || topModel.includes("gpt-4-turbo")) {
        rootCause = "MODEL_OVERPROVISIONING";
        title = `Expensive Flagship Model Surge (${topModel})`;
        recommendedFix = `Restrict ${topModel} behind an explicit budget gate and route routine calls to a mini/flash/haiku tier.`;
      }
      incidents.push({
        id: `INC-${date.replace(/-/g, "")}`,
        date,
        severity: excessUsd >= 200 || zScore >= 10 ? "critical" : excessUsd >= 50 ? "high" : "medium",
        rootCause,
        title,
        detail: `Daily spend reached $${round2(spendUsd).toLocaleString()} vs normal baseline $${round2(med).toLocaleString()} (Modified Z=${zScore}, ${requests.toLocaleString()} calls). Primary driver: ${topClient} / ${topApiKey} (${topModel}).`,
        actualUsd: round2(spendUsd),
        expectedUsd: round2(med),
        excessUsd,
        zScore,
        topProvider,
        topModel,
        topClient,
        topApiKey,
        requests,
        disputeEligible: rootCause === "RUNAWAY_AGENT_LOOP" || excessUsd >= 100,
        recommendedFix
      });
    }
  }
  const totalBilledUsd = round2(sorted.reduce((s, r) => s + r.effectiveUsd, 0));
  const totalRecalculatedUsd = round2(
    sorted.reduce((s, r) => s + (r.recalculatedUsd > 0 ? r.recalculatedUsd : r.effectiveUsd), 0)
  );
  const reconciliationDeltaUsd = round2(sorted.reduce((s, r) => s + r.deltaUsd, 0));
  if (reconciliationDeltaUsd > Math.max(5, totalRecalculatedUsd * 0.05)) {
    const worst = [...sorted].sort((a, b) => b.deltaUsd - a.deltaUsd)[0];
    incidents.push({
      id: "INC-RECON-DELTA",
      date: worst?.date || dates[dates.length - 1] || "2026-11-30",
      severity: reconciliationDeltaUsd >= 50 ? "high" : "medium",
      rootCause: "BILLING_OVERCHARGE_DELTA",
      title: `Invoice vs Token Rate-Card Discrepancy (+$${reconciliationDeltaUsd.toFixed(2)})`,
      detail: `Billed total ($${totalBilledUsd.toFixed(2)}) exceeds deterministic token rate-card calculation ($${totalRecalculatedUsd.toFixed(2)}) by $${reconciliationDeltaUsd.toFixed(2)}.`,
      actualUsd: totalBilledUsd,
      expectedUsd: totalRecalculatedUsd,
      excessUsd: reconciliationDeltaUsd,
      zScore: 0,
      topProvider: worst?.provider || "unknown",
      topModel: worst?.normalizedModel || "unknown",
      topClient: worst?.client || "default",
      topApiKey: worst?.apiKey || "default",
      requests: sorted.reduce((s, r) => s + r.requests, 0),
      disputeEligible: true,
      recommendedFix: "Attach this reconciled token breakdown table to a provider billing dispute ticket requesting rate verification/credit."
    });
  }
  const provMap = /* @__PURE__ */ new Map();
  for (const r of sorted) {
    const curr = provMap.get(r.provider) || {
      provider: r.provider,
      spendUsd: 0,
      recalculatedUsd: 0,
      deltaUsd: 0,
      requests: 0,
      inputTokens: 0,
      outputTokens: 0,
      cacheReadTokens: 0,
      sharePct: 0
    };
    curr.spendUsd += r.effectiveUsd;
    curr.recalculatedUsd += r.recalculatedUsd > 0 ? r.recalculatedUsd : r.effectiveUsd;
    curr.deltaUsd += r.deltaUsd;
    curr.requests += r.requests;
    curr.inputTokens += r.inputTokens;
    curr.outputTokens += r.outputTokens;
    curr.cacheReadTokens += r.cacheReadTokens;
    provMap.set(r.provider, curr);
  }
  const providers = [...provMap.values()].map((p) => ({
    ...p,
    spendUsd: round2(p.spendUsd),
    recalculatedUsd: round2(p.recalculatedUsd),
    deltaUsd: round2(p.deltaUsd),
    sharePct: totalBilledUsd > 0 ? round2(p.spendUsd / totalBilledUsd * 100) : 0
  })).sort((a, b) => b.spendUsd - a.spendUsd);
  const modMap = /* @__PURE__ */ new Map();
  for (const r of sorted) {
    const key = `${r.provider}::${r.normalizedModel}`;
    const pricing = resolveModelPricing(r.normalizedModel, r.provider);
    const downgradeTarget = pricing?.downgradeTarget || null;
    const downgradePricing = downgradeTarget ? PRICING_CATALOG.find((x) => x.id === downgradeTarget) || null : null;
    const altCost = downgradePricing ? computeTokenCostUsd(downgradePricing, r.inputTokens, r.outputTokens, r.cacheReadTokens, r.cacheWriteTokens) : r.effectiveUsd;
    const rowSaving = downgradePricing ? Math.max(0, r.effectiveUsd - altCost) : 0;
    const curr = modMap.get(key) || {
      provider: r.provider,
      model: r.normalizedModel,
      spendUsd: 0,
      requests: 0,
      inputTokens: 0,
      outputTokens: 0,
      cacheReadTokens: 0,
      avgOutputPerReq: 0,
      downgradeTarget,
      potentialRouteSavingsUsd: 0
    };
    curr.spendUsd += r.effectiveUsd;
    curr.requests += r.requests;
    curr.inputTokens += r.inputTokens;
    curr.outputTokens += r.outputTokens;
    curr.cacheReadTokens += r.cacheReadTokens;
    curr.potentialRouteSavingsUsd += rowSaving;
    modMap.set(key, curr);
  }
  const models = [...modMap.values()].map((m) => ({
    ...m,
    spendUsd: round2(m.spendUsd),
    avgOutputPerReq: m.requests > 0 ? Math.round(m.outputTokens / m.requests) : 0,
    potentialRouteSavingsUsd: round2(m.potentialRouteSavingsUsd)
  })).sort((a, b) => b.spendUsd - a.spendUsd);
  const totalRequests = sorted.reduce((s, r) => s + r.requests, 0);
  const totalInputTokens = sorted.reduce((s, r) => s + r.inputTokens, 0);
  const totalOutputTokens = sorted.reduce((s, r) => s + r.outputTokens, 0);
  const totalCacheReadTokens = sorted.reduce((s, r) => s + r.cacheReadTokens, 0);
  const overallCacheHitPct = totalInputTokens + totalCacheReadTokens > 0 ? round2(totalCacheReadTokens / (totalInputTokens + totalCacheReadTokens) * 100) : 0;
  const totalExcessAnomalyUsd = round2(
    dailySeries.filter((d) => d.isAnomaly).reduce((s, d) => s + d.excessUsd, 0)
  );
  const clients = [...new Set(sorted.map((r) => r.client))].sort();
  const auditHash = computeAuditDigest(sorted);
  const dateRange = {
    start: dates[0] || "N/A",
    end: dates[dates.length - 1] || "N/A",
    days: dates.length
  };
  const primaryIncident = incidents[0];
  const disputeLetterText = buildDisputeSupportLetter({
    auditHash,
    dateRange,
    totalBilledUsd,
    baselineDailyMedianUsd: round2(med),
    totalExcessAnomalyUsd,
    reconciliationDeltaUsd,
    primaryIncident,
    incidents
  });
  return {
    generatedAtUtc: (/* @__PURE__ */ new Date()).toISOString(),
    auditHash,
    sourceFiles,
    dateRange,
    totalRecords: sorted.length,
    totalRequests,
    totalInputTokens,
    totalOutputTokens,
    totalCacheReadTokens,
    totalBilledUsd,
    totalRecalculatedUsd,
    reconciliationDeltaUsd,
    baselineDailyMedianUsd: round2(med),
    baselineDailyMadUsd: round2(mad),
    totalExcessAnomalyUsd,
    overallCacheHitPct,
    dailySeries,
    incidents,
    providers,
    models,
    clients,
    disputeLetterText,
    records: sorted
  };
}
function buildDisputeSupportLetter(ctx) {
  const incSummary = ctx.incidents.length > 0 ? ctx.incidents.map(
    (inc) => `- [${inc.date}] ${inc.title}: Billed $${inc.actualUsd.toFixed(2)} vs Expected $${inc.expectedUsd.toFixed(2)} (Excess: $${inc.excessUsd.toFixed(2)}, Key/Project: ${inc.topApiKey}, Model: ${inc.topModel})`
  ).join("\n") : "- No extreme spike anomalies detected; request pertains to billing rate verification.";
  const requestedCredit = round2(
    Math.max(ctx.totalExcessAnomalyUsd, ctx.reconciliationDeltaUsd)
  );
  return `Subject: Billing Anomaly Review & One-Time Goodwill Credit Request (Audit Ref: ${ctx.auditHash})

Hello Billing & Trust Support Team,

I am writing to request a billing review and a one-time goodwill credit adjustment for an unintentional anomalous API spend spike during our ${ctx.dateRange.start} to ${ctx.dateRange.end} billing cycle.

1. Summary of Verified Usage Baseline vs. Incident
- Normal Daily Baseline Spend (Median): $${ctx.baselineDailyMedianUsd.toFixed(2)} / day
- Total Cycle Spend: $${ctx.totalBilledUsd.toFixed(2)}
- Verified Anomalous Excess Spend: $${ctx.totalExcessAnomalyUsd.toFixed(2)}
- Requested Review / Credit Amount: $${requestedCredit.toFixed(2)}
- Local Forensic Audit Digest: ${ctx.auditHash}

2. Forensically Isolated Incident(s)
${incSummary}

3. Corrective Engineering Safeguards Already Deployed
- Revoked/rotated the affected API key (${ctx.primaryIncident?.topApiKey || "affected production key"}) and halted the retry loop immediately upon detection.
- Implemented an automated per-hour USD hard circuit breaker and retry cap in our application middleware.
- Enabled prompt caching and fallback routing to prevent recurrence.

We value your platform and plan to continue running our normal production workloads (~$${ctx.baselineDailyMedianUsd.toFixed(2)}/day). Attached is our complete forensic audit PDF with daily time-series Z-score verification and token-level reconciliation.

Thank you for reviewing this request.

Best regards,
[Your Name / Organization ID]`;
}
function simulateOptimizations(report, opts) {
  const nonAnomalyRecords = report.records.filter((r) => {
    const day = report.dailySeries.find((d) => d.date === r.date);
    return !day?.isAnomaly;
  });
  const circuitBreakerSavingsUsd = opts.enableCircuitBreaker ? report.totalExcessAnomalyUsd : 0;
  const targetCacheRatio = Math.max(0, Math.min(0.9, opts.targetCacheHitRatePct / 100));
  let cacheSavingsUsd = 0;
  for (const r of nonAnomalyRecords) {
    const pricing = resolveModelPricing(r.normalizedModel, r.provider);
    if (!pricing || pricing.inputPer1M <= pricing.cacheReadPer1M) continue;
    const totalIn = r.inputTokens + r.cacheReadTokens;
    const desiredCached = totalIn * targetCacheRatio;
    const additionalCached = Math.max(0, desiredCached - r.cacheReadTokens);
    const discountPer1M = pricing.inputPer1M - pricing.cacheReadPer1M;
    cacheSavingsUsd += additionalCached / 1e6 * discountPer1M;
  }
  const routeRatio = Math.max(0, Math.min(0.9, opts.simpleCallRoutingPct / 100));
  let routingSavingsUsd = 0;
  for (const r of nonAnomalyRecords) {
    const pricing = resolveModelPricing(r.normalizedModel, r.provider);
    if (!pricing?.downgradeTarget) continue;
    const targetPricing = PRICING_CATALOG.find((x) => x.id === pricing.downgradeTarget);
    if (!targetPricing) continue;
    const currCost = r.recalculatedUsd > 0 ? r.recalculatedUsd : r.effectiveUsd;
    const altCost = computeTokenCostUsd(
      targetPricing,
      r.inputTokens,
      r.outputTokens,
      r.cacheReadTokens,
      r.cacheWriteTokens
    );
    if (currCost > altCost) {
      routingSavingsUsd += (currCost - altCost) * routeRatio * (1 - targetCacheRatio * 0.35);
    }
  }
  cacheSavingsUsd = round2(cacheSavingsUsd);
  routingSavingsUsd = round2(routingSavingsUsd);
  const totalProjectedSavingsUsd = round2(
    Math.min(report.totalBilledUsd, circuitBreakerSavingsUsd + cacheSavingsUsd + routingSavingsUsd)
  );
  const optimizedTotalUsd = round2(Math.max(0, report.totalBilledUsd - totalProjectedSavingsUsd));
  const savingsPct = report.totalBilledUsd > 0 ? round2(totalProjectedSavingsUsd / report.totalBilledUsd * 100) : 0;
  const days = Math.max(1, report.dateRange.days);
  const steadyDailySavings = (cacheSavingsUsd + routingSavingsUsd) / days;
  const annualizedSavingsUsd = round2(steadyDailySavings * 365 + circuitBreakerSavingsUsd * 2);
  const recommendedHourlyCap = round2(Math.max(5, report.baselineDailyMedianUsd * 0.5));
  const topFlagship = report.models.find((m) => m.downgradeTarget);
  const guardrailTsCode = `// Generated by AgentBill (MIT Open-Source) \u2014 Audit Ref: ${report.auditHash}
// Drop-in hourly circuit breaker + smart model router preventing runaway AI billing loops.

export interface GuardConfig {
  maxHourlyUsd: number;
  maxRetriesPerMinute: number;
  routeSimpleCallsToMini: boolean;
}

export const AGENTBILL_GUARD: GuardConfig = {
  maxHourlyUsd: ${recommendedHourlyCap}, // ~50% of normal daily baseline ($${report.baselineDailyMedianUsd.toFixed(2)}/day)
  maxRetriesPerMinute: 12,
  routeSimpleCallsToMini: ${opts.simpleCallRoutingPct > 0 ? "true" : "false"},
};

let hourBucket = new Date().toISOString().slice(0, 13);
let hourlySpendUsd = 0;

export function selectSafeModel(requestedModel: string, estimatedOutputTokens: number): string {
  if (!AGENTBILL_GUARD.routeSimpleCallsToMini || estimatedOutputTokens > 400) {
    return requestedModel;
  }
  const downgradeMap: Record<string, string> = {
    'gpt-4o': 'gpt-4o-mini',
    'gpt-4.1': 'gpt-4.1-mini',
    'gpt-5': 'gpt-5-mini',
    'claude-opus-4': 'claude-sonnet-4',
    'claude-sonnet-4': 'claude-3-5-haiku',
    'gemini-2.5-pro': 'gemini-2.5-flash',
  };
  return downgradeMap[requestedModel] ?? requestedModel;
}

export function enforceBudgetCircuitBreaker(estimatedCallUsd: number): void {
  const nowHour = new Date().toISOString().slice(0, 13);
  if (nowHour !== hourBucket) {
    hourBucket = nowHour;
    hourlySpendUsd = 0;
  }
  if (hourlySpendUsd + estimatedCallUsd > AGENTBILL_GUARD.maxHourlyUsd) {
    throw new Error(
      \`[AgentBill CircuitBreaker] Blocked call: hourly spend ($\${(hourlySpendUsd + estimatedCallUsd).toFixed(2)}) exceeds cap ($\${AGENTBILL_GUARD.maxHourlyUsd})\`
    );
  }
  hourlySpendUsd += estimatedCallUsd;
}
`;
  const litellmYamlConfig = `# Generated by AgentBill (MIT Open-Source) \u2014 Audit Ref: ${report.auditHash}
# Drop-in LiteLLM Proxy router & budget ceiling based on your verified baseline ($${report.baselineDailyMedianUsd.toFixed(2)}/day).

model_list:
  - model_name: primary-smart
    litellm_params:
      model: ${topFlagship ? topFlagship.model : "gpt-4o"}
      max_budget: ${round2(Math.max(20, report.baselineDailyMedianUsd * 2))}
      budget_duration: 1d
  - model_name: economy-fast
    litellm_params:
      model: ${topFlagship?.downgradeTarget || "gpt-4o-mini"}
      max_budget: ${round2(Math.max(10, report.baselineDailyMedianUsd))}
      budget_duration: 1d

litellm_settings:
  cache: true
  num_retries: 2
  request_timeout: 45
  fallbacks:
    - {"primary-smart": ["economy-fast"]}

general_settings:
  max_budget: ${round2(Math.max(50, report.baselineDailyMedianUsd * 35))}
  budget_duration: 30d
`;
  const n8nCodeNodeJson = JSON.stringify(
    {
      name: "AgentBill Hourly Circuit Breaker",
      type: "n8n-nodes-base.code",
      typeVersion: 2,
      parameters: {
        jsCode: `// Paste inside an n8n Code Node right before your OpenAI/Anthropic node
const MAX_CALLS_PER_HOUR = ${Math.max(50, Math.round(report.totalRequests / Math.max(1, report.dateRange.days) * 0.4))};
const staticData = $getWorkflowStaticData('global');
const hourKey = new Date().toISOString().slice(0, 13);
if (staticData.hourKey !== hourKey) {
  staticData.hourKey = hourKey;
  staticData.callCount = 0;
}
staticData.callCount = (staticData.callCount || 0) + $input.all().length;
if (staticData.callCount > MAX_CALLS_PER_HOUR) {
  throw new Error('AgentBill Circuit Breaker: Halted runaway n8n loop (' + staticData.callCount + ' calls in ' + hourKey + ')');
}
return $input.all();`
      }
    },
    null,
    2
  );
  return {
    currentTotalUsd: report.totalBilledUsd,
    cacheSavingsUsd,
    routingSavingsUsd,
    circuitBreakerSavingsUsd,
    totalProjectedSavingsUsd,
    optimizedTotalUsd,
    savingsPct,
    annualizedSavingsUsd,
    guardrailTsCode,
    litellmYamlConfig,
    n8nCodeNodeJson
  };
}

// ../../../../../../AI-Native/workspaces/AGENTBILL_OSS/src/core/agencyBilling.ts
function round22(n) {
  return Math.round(n * 100) / 100;
}
var DEFAULT_AGENCY_PROFILE = {
  agencyName: "Northstar AI Automation Studio",
  agencyEmail: "billing@northstar-ai.example",
  agencyAddress: "548 Market St, Suite 40200, San Francisco, CA 94104",
  taxId: "EIN 94-0000000",
  currency: "USD",
  fxRateFromUsd: 1,
  defaultMarkupPct: 100,
  // 2.0x multiplier (+100% markup)
  defaultRetainerUsd: 250,
  taxRatePct: 0,
  hideRawApiCost: true,
  paymentTerms: "Net 14 days via ACH / Wire Transfer"
};
function formatMoney(amountUsd, profile) {
  const converted = amountUsd * profile.fxRateFromUsd;
  if (profile.currency === "KRW") {
    return `KRW ${Math.round(converted).toLocaleString("en-US")}`;
  }
  if (profile.currency === "EUR") {
    return `EUR ${converted.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `$${converted.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function buildClientInvoices(report, profile, overrides = {}) {
  const byClient = /* @__PURE__ */ new Map();
  for (const rec of report.records) {
    const list = byClient.get(rec.client) || [];
    list.push(rec);
    byClient.set(rec.client, list);
  }
  const issueDate = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const dueObj = new Date(Date.now() + 14 * 86400 * 1e3);
  const defaultDue = dueObj.toISOString().slice(0, 10);
  const ym = report.dateRange.end.slice(0, 7).replace("-", "") || issueDate.slice(0, 7).replace("-", "");
  const invoices = [];
  let idx = 1;
  for (const [clientId, recs] of [...byClient.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const ov = overrides[clientId] || {};
    const markupPct = ov.markupPct ?? profile.defaultMarkupPct;
    const retainerUsd = ov.retainerUsd ?? profile.defaultRetainerUsd;
    const taxRatePct = ov.taxRatePct ?? profile.taxRatePct;
    const displayName = ov.displayName || clientId;
    const clientEmail = ov.clientEmail || `ap@${clientId.toLowerCase().replace(/[^a-z0-9]+/g, "") || "client"}.example`;
    const invoiceNumber = ov.invoiceNumber || `INV-${ym}-${String(idx).padStart(3, "0")}`;
    const dueDate = ov.dueDate || defaultDue;
    const lineMap = /* @__PURE__ */ new Map();
    for (const r of recs) {
      const k = `${r.provider}::${r.normalizedModel}`;
      const curr = lineMap.get(k) || {
        description: `${r.provider.toUpperCase()} ${r.normalizedModel} Compute Usage`,
        provider: r.provider,
        model: r.normalizedModel,
        requests: 0,
        totalTokens: 0,
        rawCostUsd: 0,
        billedUsd: 0
      };
      curr.requests += r.requests;
      curr.totalTokens += r.inputTokens + r.outputTokens + r.cacheReadTokens;
      curr.rawCostUsd += r.effectiveUsd;
      lineMap.set(k, curr);
    }
    const multiplier = 1 + markupPct / 100;
    const lines = [...lineMap.values()].map((l) => ({
      ...l,
      rawCostUsd: round22(l.rawCostUsd),
      billedUsd: round22(l.rawCostUsd * multiplier)
    })).sort((a, b) => b.billedUsd - a.billedUsd);
    const rawApiCostUsd = round22(lines.reduce((s, l) => s + l.rawCostUsd, 0));
    const billedUsageUsd = round22(lines.reduce((s, l) => s + l.billedUsd, 0));
    const markupAmountUsd = round22(billedUsageUsd - rawApiCostUsd);
    const subtotalUsd = round22(billedUsageUsd + retainerUsd);
    const taxAmountUsd = round22(subtotalUsd * (taxRatePct / 100));
    const totalDueUsd = round22(subtotalUsd + taxAmountUsd);
    const profitUsd = subtotalUsd - rawApiCostUsd;
    const effectiveMarginPct = subtotalUsd > 0 ? round22(profitUsd / subtotalUsd * 100) : 0;
    const dates = recs.map((r) => r.date).sort();
    invoices.push({
      clientId,
      displayName,
      clientEmail,
      invoiceNumber,
      issueDate,
      dueDate,
      periodStart: dates[0] || report.dateRange.start,
      periodEnd: dates[dates.length - 1] || report.dateRange.end,
      rawApiCostUsd,
      markupPct,
      markupAmountUsd,
      retainerUsd,
      subtotalUsd,
      taxRatePct,
      taxAmountUsd,
      totalDueUsd,
      effectiveMarginPct,
      totalRequests: recs.reduce((s, r) => s + r.requests, 0),
      totalTokens: recs.reduce((s, r) => s + r.inputTokens + r.outputTokens + r.cacheReadTokens, 0),
      lines
    });
    idx++;
  }
  return invoices.sort((a, b) => b.totalDueUsd - a.totalDueUsd);
}

// ../../../../../../AI-Native/workspaces/AGENTBILL_OSS/src/core/pdfGenerator.ts
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
function safePdfText(input) {
  return input.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/\u2022|\u00B7/g, "*").replace(/[^\x20-\x7E\n]/g, "?");
}
function wrapText(text, font, size, maxWidth) {
  const out = [];
  for (const para of safePdfText(text).split("\n")) {
    if (!para.trim()) {
      out.push("");
      continue;
    }
    const words = para.split(" ");
    let line = "";
    for (const w of words) {
      const candidate = line ? `${line} ${w}` : w;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        line = candidate;
      } else {
        if (line) out.push(line);
        line = w;
      }
    }
    if (line) out.push(line);
  }
  return out;
}
function drawKpiCard(page, font, bold, x, y, w, h, label, value, accent) {
  page.drawRectangle({
    x,
    y,
    width: w,
    height: h,
    color: rgb(0.97, 0.98, 0.995),
    borderColor: rgb(0.86, 0.89, 0.93),
    borderWidth: 1
  });
  page.drawRectangle({
    x,
    y: y + h - 3,
    width: w,
    height: 3,
    color: rgb(accent[0], accent[1], accent[2])
  });
  page.drawText(safePdfText(label), {
    x: x + 10,
    y: y + h - 18,
    size: 8,
    font,
    color: rgb(0.38, 0.44, 0.53)
  });
  const safeVal = safePdfText(value);
  const valSize = safeVal.length > 16 ? 10.8 : safeVal.length > 12 ? 12.2 : 13.5;
  page.drawText(safeVal, {
    x: x + 10,
    y: y + 12,
    size: valSize,
    font: bold,
    color: rgb(0.06, 0.09, 0.16)
  });
}
async function buildDisputeEvidencePdf(report, sim) {
  const doc = await PDFDocument.create();
  doc.setTitle(`AgentBill Forensic Dispute Evidence Pack - ${report.auditHash}`);
  doc.setAuthor("AgentBill Open-Source Forensics Engine (MIT)");
  doc.setCreator("AgentBill v1.0");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mono = await doc.embedFont(StandardFonts.Courier);
  const p1 = doc.addPage([612, 792]);
  const W = 612;
  const M = 40;
  p1.drawRectangle({ x: 0, y: 710, width: W, height: 82, color: rgb(0.03, 0.06, 0.13) });
  p1.drawText("AGENTBILL // AI BILLING FORENSICS & DISPUTE EVIDENCE PACK", {
    x: M,
    y: 758,
    size: 13.5,
    font: bold,
    color: rgb(1, 1, 1)
  });
  p1.drawText(
    safePdfText(
      `Audit Ref: ${report.auditHash}  |  Window: ${report.dateRange.start}..${report.dateRange.end} (${report.dateRange.days}d)  |  Date: ${report.generatedAtUtc.slice(0, 10)}`
    ),
    { x: M, y: 737, size: 8, font: mono, color: rgb(0.74, 0.82, 0.94) }
  );
  p1.drawText("100% Local-First Deterministic Reconciliation (MIT Open-Source) - Zero Server Transmission", {
    x: M,
    y: 722,
    size: 8,
    font,
    color: rgb(0.55, 0.68, 0.86)
  });
  const cardY = 640;
  const cardW = (W - M * 2 - 24) / 4;
  drawKpiCard(p1, font, bold, M, cardY, cardW, 54, "TOTAL BILLED SPEND", `$${report.totalBilledUsd.toFixed(2)}`, [0.15, 0.39, 0.92]);
  drawKpiCard(p1, font, bold, M + cardW + 8, cardY, cardW, 54, "NORMAL DAILY BASELINE", `$${report.baselineDailyMedianUsd.toFixed(2)}/d`, [0.06, 0.56, 0.45]);
  drawKpiCard(p1, font, bold, M + (cardW + 8) * 2, cardY, cardW, 54, "ANOMALOUS EXCESS", `$${report.totalExcessAnomalyUsd.toFixed(2)}`, [0.86, 0.15, 0.15]);
  drawKpiCard(p1, font, bold, M + (cardW + 8) * 3, cardY, cardW, 54, "PROJECTED SAVINGS", `$${sim.totalProjectedSavingsUsd.toFixed(2)} (${sim.savingsPct}%)`, [0.31, 0.27, 0.9]);
  const chartX = M;
  const chartY = 485;
  const chartW = W - M * 2;
  const chartH = 128;
  p1.drawText("1. DAILY SPEND FORENSIC TIMELINE (RED = MODIFIED Z-SCORE ANOMALY)", {
    x: chartX,
    y: chartY + chartH + 10,
    size: 9.5,
    font: bold,
    color: rgb(0.08, 0.12, 0.22)
  });
  p1.drawRectangle({
    x: chartX,
    y: chartY,
    width: chartW,
    height: chartH,
    color: rgb(0.985, 0.99, 0.998),
    borderColor: rgb(0.86, 0.89, 0.93),
    borderWidth: 1
  });
  const series = report.dailySeries.slice(-31);
  const maxSpend = Math.max(...series.map((d) => d.spendUsd), report.baselineDailyMedianUsd * 2, 1);
  const innerPadL = 44;
  const innerPadR = 14;
  const innerPadB = 22;
  const innerPadT = 16;
  const plotW = chartW - innerPadL - innerPadR;
  const plotH = chartH - innerPadB - innerPadT;
  const baseLineY = chartY + innerPadB + report.baselineDailyMedianUsd / maxSpend * plotH;
  p1.drawLine({
    start: { x: chartX + innerPadL, y: baseLineY },
    end: { x: chartX + chartW - innerPadR, y: baseLineY },
    color: rgb(0.06, 0.56, 0.45),
    thickness: 0.9,
    dashArray: [4, 3]
  });
  p1.drawText(`$${Math.round(maxSpend)}`, {
    x: chartX + 6,
    y: chartY + chartH - innerPadT - 4,
    size: 7.5,
    font: mono,
    color: rgb(0.45, 0.5, 0.58)
  });
  p1.drawText(`Base $${report.baselineDailyMedianUsd.toFixed(0)}`, {
    x: chartX + 4,
    y: Math.min(chartY + chartH - 24, Math.max(chartY + innerPadB, baseLineY - 2)),
    size: 6.5,
    font: mono,
    color: rgb(0.06, 0.5, 0.4)
  });
  if (series.length > 0) {
    const slotW = plotW / series.length;
    const barW = Math.max(4, Math.min(18, slotW * 0.72));
    series.forEach((pt, idx) => {
      const barH = Math.max(2, pt.spendUsd / maxSpend * plotH);
      const bx = chartX + innerPadL + idx * slotW + (slotW - barW) / 2;
      const by = chartY + innerPadB;
      p1.drawRectangle({
        x: bx,
        y: by,
        width: barW,
        height: barH,
        color: pt.isAnomaly ? rgb(0.86, 0.15, 0.15) : rgb(0.15, 0.39, 0.92)
      });
      if (series.length <= 14 || idx % Math.ceil(series.length / 8) === 0 || pt.isAnomaly) {
        p1.drawText(pt.date.slice(5), {
          x: Math.max(chartX + innerPadL, bx - 4),
          y: chartY + 7,
          size: 6.5,
          font: mono,
          color: pt.isAnomaly ? rgb(0.8, 0.1, 0.1) : rgb(0.42, 0.48, 0.56)
        });
      }
    });
  }
  let curY = 458;
  p1.drawText("2. ISOLATED ANOMALOUS INCIDENTS & ROOT-CAUSE EVIDENCE", {
    x: M,
    y: curY,
    size: 9.5,
    font: bold,
    color: rgb(0.08, 0.12, 0.22)
  });
  curY -= 16;
  p1.drawRectangle({ x: M, y: curY - 4, width: W - M * 2, height: 18, color: rgb(0.93, 0.95, 0.98) });
  const cols = [M + 6, M + 74, M + 184, M + 286, M + 368, M + 448];
  ["DATE", "ROOT CAUSE", "KEY / PROJECT", "MODEL", "BILLED", "EXCESS (Z)"].forEach((h, i) => {
    p1.drawText(h, { x: cols[i], y: curY + 1, size: 7.5, font: bold, color: rgb(0.22, 0.28, 0.38) });
  });
  curY -= 20;
  if (report.incidents.length === 0) {
    p1.drawText("No statistical anomalies exceeded Z >= 3.5 during this billing window.", {
      x: M + 6,
      y: curY,
      size: 8.5,
      font,
      color: rgb(0.35, 0.42, 0.52)
    });
    curY -= 20;
  } else {
    for (const inc of report.incidents.slice(0, 6)) {
      p1.drawText(inc.date, { x: cols[0], y: curY, size: 8, font: mono, color: rgb(0.1, 0.14, 0.22) });
      p1.drawText(safePdfText(inc.rootCause.slice(0, 20)), { x: cols[1], y: curY, size: 7.5, font: bold, color: rgb(0.75, 0.12, 0.12) });
      p1.drawText(safePdfText(inc.topApiKey.slice(0, 18)), { x: cols[2], y: curY, size: 7.5, font: mono, color: rgb(0.2, 0.25, 0.35) });
      p1.drawText(safePdfText(inc.topModel.slice(0, 15)), { x: cols[3], y: curY, size: 7.5, font, color: rgb(0.2, 0.25, 0.35) });
      p1.drawText(`$${inc.actualUsd.toFixed(2)}`, { x: cols[4], y: curY, size: 8, font: mono, color: rgb(0.1, 0.14, 0.22) });
      p1.drawText(`+$${inc.excessUsd.toFixed(2)} (${inc.zScore})`, { x: cols[5], y: curY, size: 8, font: bold, color: rgb(0.8, 0.1, 0.1) });
      curY -= 16;
    }
  }
  curY -= 14;
  p1.drawText("3. PROVIDER RATE-CARD RECONCILIATION SUMMARY", {
    x: M,
    y: curY,
    size: 9.5,
    font: bold,
    color: rgb(0.08, 0.12, 0.22)
  });
  curY -= 16;
  p1.drawRectangle({ x: M, y: curY - 4, width: W - M * 2, height: 18, color: rgb(0.93, 0.95, 0.98) });
  const pCols = [M + 6, M + 110, M + 210, M + 315, M + 420];
  ["PROVIDER", "REQUESTS", "BILLED USD", "RECALC USD", "DELTA USD"].forEach((h, i) => {
    p1.drawText(h, { x: pCols[i], y: curY + 1, size: 7.5, font: bold, color: rgb(0.22, 0.28, 0.38) });
  });
  curY -= 20;
  for (const prov of report.providers.slice(0, 6)) {
    p1.drawText(prov.provider.toUpperCase(), { x: pCols[0], y: curY, size: 8, font: bold, color: rgb(0.1, 0.14, 0.22) });
    p1.drawText(prov.requests.toLocaleString("en-US"), { x: pCols[1], y: curY, size: 8, font: mono, color: rgb(0.2, 0.25, 0.35) });
    p1.drawText(`$${prov.spendUsd.toFixed(2)}`, { x: pCols[2], y: curY, size: 8, font: mono, color: rgb(0.1, 0.14, 0.22) });
    p1.drawText(`$${prov.recalculatedUsd.toFixed(2)}`, { x: pCols[3], y: curY, size: 8, font: mono, color: rgb(0.2, 0.25, 0.35) });
    p1.drawText(`${prov.deltaUsd >= 0 ? "+" : ""}$${prov.deltaUsd.toFixed(2)}`, {
      x: pCols[4],
      y: curY,
      size: 8,
      font: bold,
      color: Math.abs(prov.deltaUsd) > 1 ? rgb(0.8, 0.1, 0.1) : rgb(0.06, 0.56, 0.45)
    });
    curY -= 16;
  }
  p1.drawLine({ start: { x: M, y: 42 }, end: { x: W - M, y: 42 }, color: rgb(0.86, 0.89, 0.93), thickness: 0.8 });
  p1.drawText(`AgentBill Open-Source Forensic Report  |  Audit Digest: ${report.auditHash}  |  Page 1 of 2`, {
    x: M,
    y: 26,
    size: 7.5,
    font: mono,
    color: rgb(0.45, 0.5, 0.58)
  });
  const p2 = doc.addPage([612, 792]);
  p2.drawRectangle({ x: 0, y: 742, width: W, height: 50, color: rgb(0.03, 0.06, 0.13) });
  p2.drawText("4. PROVIDER BILLING SUPPORT DISPUTE LETTER (READY TO SUBMIT)", {
    x: M,
    y: 762,
    size: 11,
    font: bold,
    color: rgb(1, 1, 1)
  });
  const letterLines = wrapText(report.disputeLetterText, font, 9.5, W - M * 2);
  let y2 = 716;
  for (const line of letterLines) {
    if (y2 < 110) break;
    p2.drawText(line, {
      x: M,
      y: y2,
      size: 9.5,
      font: line.startsWith("Subject:") || /^\d\./.test(line) ? bold : font,
      color: rgb(0.1, 0.14, 0.22)
    });
    y2 -= line === "" ? 9 : 13.5;
  }
  p2.drawRectangle({
    x: M,
    y: 58,
    width: W - M * 2,
    height: 44,
    color: rgb(0.94, 0.97, 1),
    borderColor: rgb(0.75, 0.85, 0.98),
    borderWidth: 1
  });
  p2.drawText("PREVENTIVE AUTO-FIX SAVINGS SUMMARY", {
    x: M + 10,
    y: 86,
    size: 8.5,
    font: bold,
    color: rgb(0.11, 0.3, 0.78)
  });
  p2.drawText(
    safePdfText(
      `Breaker: $${sim.circuitBreakerSavingsUsd.toFixed(2)}  |  Cache: $${sim.cacheSavingsUsd.toFixed(2)}  |  Routing: $${sim.routingSavingsUsd.toFixed(2)}  |  Total: $${sim.totalProjectedSavingsUsd.toFixed(2)} (${sim.savingsPct}%)`
    ),
    { x: M + 10, y: 70, size: 7.5, font: mono, color: rgb(0.12, 0.18, 0.3) }
  );
  p2.drawText(`AgentBill Open-Source Forensic Report  |  Audit Digest: ${report.auditHash}  |  Page 2 of 2`, {
    x: M,
    y: 26,
    size: 7.5,
    font: mono,
    color: rgb(0.45, 0.5, 0.58)
  });
  return doc.save();
}
async function buildClientInvoicePdf(invoice, agency) {
  const doc = await PDFDocument.create();
  doc.setTitle(`Invoice ${invoice.invoiceNumber} - ${invoice.displayName}`);
  doc.setAuthor(safePdfText(agency.agencyName));
  doc.setCreator("AgentBill Open-Source Agency Billing (MIT)");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const mono = await doc.embedFont(StandardFonts.Courier);
  const page = doc.addPage([612, 792]);
  const W = 612;
  const M = 44;
  page.drawRectangle({ x: 0, y: 784, width: W, height: 8, color: rgb(0.15, 0.39, 0.92) });
  page.drawText(safePdfText(agency.agencyName), {
    x: M,
    y: 744,
    size: 16,
    font: bold,
    color: rgb(0.06, 0.09, 0.16)
  });
  page.drawText(safePdfText(agency.agencyAddress), {
    x: M,
    y: 726,
    size: 8.5,
    font,
    color: rgb(0.38, 0.44, 0.53)
  });
  page.drawText(safePdfText(`${agency.agencyEmail}  |  ${agency.taxId}`), {
    x: M,
    y: 713,
    size: 8.5,
    font,
    color: rgb(0.38, 0.44, 0.53)
  });
  page.drawText("INVOICE", {
    x: W - M - 95,
    y: 742,
    size: 22,
    font: bold,
    color: rgb(0.15, 0.39, 0.92)
  });
  page.drawText(safePdfText(`# ${invoice.invoiceNumber}`), {
    x: W - M - 95,
    y: 724,
    size: 9.5,
    font: mono,
    color: rgb(0.1, 0.14, 0.22)
  });
  page.drawLine({ start: { x: M, y: 696 }, end: { x: W - M, y: 696 }, color: rgb(0.88, 0.9, 0.94), thickness: 1 });
  page.drawText("BILL TO", { x: M, y: 676, size: 8, font: bold, color: rgb(0.45, 0.5, 0.58) });
  page.drawText(safePdfText(invoice.displayName), { x: M, y: 660, size: 12.5, font: bold, color: rgb(0.06, 0.09, 0.16) });
  page.drawText(safePdfText(invoice.clientEmail), { x: M, y: 645, size: 9, font, color: rgb(0.32, 0.38, 0.48) });
  page.drawText(safePdfText(`Usage Period: ${invoice.periodStart} to ${invoice.periodEnd}`), {
    x: M,
    y: 630,
    size: 8.5,
    font: mono,
    color: rgb(0.32, 0.38, 0.48)
  });
  const metaX = 370;
  page.drawRectangle({
    x: metaX,
    y: 622,
    width: W - M - metaX,
    height: 62,
    color: rgb(0.97, 0.98, 0.995),
    borderColor: rgb(0.88, 0.9, 0.94),
    borderWidth: 1
  });
  page.drawText(`Issue Date:  ${invoice.issueDate}`, { x: metaX + 10, y: 666, size: 8.5, font: mono, color: rgb(0.2, 0.26, 0.36) });
  page.drawText(`Due Date:    ${invoice.dueDate}`, { x: metaX + 10, y: 651, size: 8.5, font: mono, color: rgb(0.2, 0.26, 0.36) });
  page.drawText(`Amount Due:  ${formatMoney(invoice.totalDueUsd, agency)}`, {
    x: metaX + 10,
    y: 633,
    size: 9.5,
    font: bold,
    color: rgb(0.15, 0.39, 0.92)
  });
  let y = 588;
  page.drawRectangle({ x: M, y: y - 5, width: W - M * 2, height: 22, color: rgb(0.06, 0.09, 0.16) });
  const cDesc = M + 8;
  const cReq = M + 255;
  const cTok = M + 325;
  const cAmt = W - M - 88;
  page.drawText("DESCRIPTION", { x: cDesc, y: y + 2, size: 8, font: bold, color: rgb(1, 1, 1) });
  page.drawText("CALLS", { x: cReq, y: y + 2, size: 8, font: bold, color: rgb(1, 1, 1) });
  page.drawText("TOKENS", { x: cTok, y: y + 2, size: 8, font: bold, color: rgb(1, 1, 1) });
  page.drawText("AMOUNT", { x: cAmt, y: y + 2, size: 8, font: bold, color: rgb(1, 1, 1) });
  y -= 24;
  for (const line of invoice.lines.slice(0, 14)) {
    const label = agency.hideRawApiCost ? `Managed AI Compute (${line.model})` : `${line.provider.toUpperCase()} ${line.model} (Raw $${line.rawCostUsd.toFixed(2)} + ${invoice.markupPct}%)`;
    page.drawText(safePdfText(label.slice(0, 44)), { x: cDesc, y, size: 9, font, color: rgb(0.1, 0.14, 0.22) });
    page.drawText(line.requests.toLocaleString("en-US"), { x: cReq, y, size: 8.5, font: mono, color: rgb(0.32, 0.38, 0.48) });
    page.drawText(`${(line.totalTokens / 1e6).toFixed(2)}M`, { x: cTok, y, size: 8.5, font: mono, color: rgb(0.32, 0.38, 0.48) });
    page.drawText(formatMoney(line.billedUsd, agency), { x: cAmt, y, size: 9, font: bold, color: rgb(0.06, 0.09, 0.16) });
    page.drawLine({ start: { x: M, y: y - 7 }, end: { x: W - M, y: y - 7 }, color: rgb(0.92, 0.94, 0.96), thickness: 0.7 });
    y -= 22;
  }
  if (invoice.retainerUsd > 0) {
    page.drawText("Monthly AI Automation Operations & Monitoring Retainer", {
      x: cDesc,
      y,
      size: 9,
      font,
      color: rgb(0.1, 0.14, 0.22)
    });
    page.drawText("1 mo", { x: cReq, y, size: 8.5, font: mono, color: rgb(0.32, 0.38, 0.48) });
    page.drawText("-", { x: cTok, y, size: 8.5, font: mono, color: rgb(0.32, 0.38, 0.48) });
    page.drawText(formatMoney(invoice.retainerUsd, agency), { x: cAmt, y, size: 9, font: bold, color: rgb(0.06, 0.09, 0.16) });
    page.drawLine({ start: { x: M, y: y - 7 }, end: { x: W - M, y: y - 7 }, color: rgb(0.92, 0.94, 0.96), thickness: 0.7 });
    y -= 26;
  }
  const totX = 350;
  y -= 10;
  page.drawText("Subtotal", { x: totX, y, size: 9.5, font, color: rgb(0.35, 0.42, 0.52) });
  page.drawText(formatMoney(invoice.subtotalUsd, agency), { x: cAmt, y, size: 9.5, font: mono, color: rgb(0.1, 0.14, 0.22) });
  y -= 18;
  page.drawText(`Tax (${invoice.taxRatePct}%)`, { x: totX, y, size: 9.5, font, color: rgb(0.35, 0.42, 0.52) });
  page.drawText(formatMoney(invoice.taxAmountUsd, agency), { x: cAmt, y, size: 9.5, font: mono, color: rgb(0.1, 0.14, 0.22) });
  y -= 24;
  page.drawRectangle({ x: totX - 8, y: y - 8, width: W - M - totX + 8, height: 28, color: rgb(0.94, 0.97, 1) });
  page.drawText("TOTAL DUE", { x: totX, y: y + 2, size: 11, font: bold, color: rgb(0.11, 0.3, 0.78) });
  page.drawText(formatMoney(invoice.totalDueUsd, agency), { x: cAmt - 6, y: y + 2, size: 11.5, font: bold, color: rgb(0.11, 0.3, 0.78) });
  page.drawText("PAYMENT TERMS & NOTES", { x: M, y: 110, size: 8, font: bold, color: rgb(0.45, 0.5, 0.58) });
  page.drawText(safePdfText(agency.paymentTerms), { x: M, y: 95, size: 9, font, color: rgb(0.18, 0.24, 0.34) });
  page.drawLine({ start: { x: M, y: 46 }, end: { x: W - M, y: 46 }, color: rgb(0.88, 0.9, 0.94), thickness: 0.8 });
  page.drawText(
    safePdfText(`Generated locally via AgentBill (MIT Open-Source)  |  Invoice ${invoice.invoiceNumber}  |  Total Calls: ${invoice.totalRequests.toLocaleString("en-US")}`),
    { x: M, y: 30, size: 7.5, font: mono, color: rgb(0.45, 0.5, 0.58) }
  );
  return doc.save();
}
export {
  DEFAULT_AGENCY_PROFILE,
  SAMPLE_AGENCY_CSV,
  SAMPLE_INCIDENT_CSV,
  analyzeBillingForensics,
  buildClientInvoicePdf,
  buildClientInvoices,
  buildDisputeEvidencePdf,
  extractTextFromPdfBytes,
  parseCsvUsage,
  parseInvoicePdfText,
  parseJsonUsage,
  simulateOptimizations
};
