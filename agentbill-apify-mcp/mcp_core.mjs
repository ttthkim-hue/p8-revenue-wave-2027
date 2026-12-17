import {
  analyzeBillingForensics,
  buildClientInvoicePdf,
  buildClientInvoices,
  buildDisputeEvidencePdf,
  DEFAULT_AGENCY_PROFILE,
  extractTextFromPdfBytes,
  parseCsvUsage,
  parseInvoicePdfText,
  parseJsonUsage,
  SAMPLE_AGENCY_CSV,
  SAMPLE_INCIDENT_CSV,
  simulateOptimizations,
} from './dist/agentbill_core.mjs';

export const MAX_DECODED_BYTES = 10 * 1024 * 1024;
export { SAMPLE_INCIDENT_CSV, SAMPLE_AGENCY_CSV };

export const TOOLS = [
  {
    name: 'agentbill_audit_content',
    description:
      'Audit an OpenAI, Anthropic, Gemini, or AWS Bedrock billing statement from CSV/JSON/JSONL text or base64 PDF. Detects runaway agent loops (Modified Z-Score), reconciles rate-card deltas, projects savings, and generates a provider dispute letter.',
    inputSchema: {
      type: 'object',
      properties: {
        csvOrJsonText: { type: 'string', description: 'Raw CSV, JSON, or JSONL usage/billing text' },
        pdfBase64: { type: 'string', description: 'Base64-encoded PDF billing statement (max 10 MB decoded)' },
        fileName: { type: 'string', description: 'Optional logical filename (e.g., billing.csv or invoice.pdf)' },
        zThreshold: { type: 'number', description: 'Modified Z-score threshold for anomaly detection (default 3.5)' },
      },
    },
  },
  {
    name: 'agentbill_generate_dispute_pdf',
    description:
      'Generate a vector multi-page Provider Billing Dispute & Refund Evidence Pack PDF (returned as base64) from CSV/JSON/JSONL text or base64 PDF.',
    inputSchema: {
      type: 'object',
      properties: {
        csvOrJsonText: { type: 'string', description: 'Raw CSV, JSON, or JSONL usage/billing text' },
        pdfBase64: { type: 'string', description: 'Base64-encoded PDF billing statement (max 10 MB decoded)' },
        fileName: { type: 'string', description: 'Optional logical filename' },
      },
    },
  },
  {
    name: 'agentbill_generate_client_invoices',
    description:
      'Split an AI agency CSV/JSON usage log by client/project/API key, apply markup and retainer, and return client-ready vector PDF invoices (base64).',
    inputSchema: {
      type: 'object',
      properties: {
        csvOrJsonText: { type: 'string', description: 'Raw CSV or JSON agency usage text' },
        fileName: { type: 'string', description: 'Optional logical filename' },
        markupPct: { type: 'number', description: 'Markup percentage applied to raw API cost (default 100)' },
        retainerUsd: { type: 'number', description: 'Monthly retainer USD per client (default 250)' },
        agencyName: { type: 'string', description: 'Agency display name for invoice headers' },
        hideRawApiCost: { type: 'boolean', description: 'Hide raw provider cost and show bundled AI compute (default true)' },
      },
      required: ['csvOrJsonText'],
    },
  },
  {
    name: 'agentbill_generate_fix_configs',
    description:
      'Generate preventive circuit-breaker & routing guardrails (agentbill-guard.ts, litellm-guard.yaml, n8n-circuit-breaker.json) calibrated to the audited baseline.',
    inputSchema: {
      type: 'object',
      properties: {
        csvOrJsonText: { type: 'string', description: 'Raw CSV, JSON, or JSONL usage/billing text' },
        pdfBase64: { type: 'string', description: 'Base64-encoded PDF billing statement (max 10 MB decoded)' },
        fileName: { type: 'string', description: 'Optional logical filename' },
      },
    },
  },
  {
    name: 'agentbill_audit_spend',
    description:
      'Lightweight Modified Z-Score (MAD) anomaly detector on a daily USD spend array (backward-compatible helper, no billing charged).',
    inputSchema: {
      type: 'object',
      required: ['daily_spend'],
      properties: {
        daily_spend: { type: 'array', items: { type: 'number' } },
        threshold_z: { type: 'number', default: 3.5 },
      },
    },
  },
];

function decodePdfBase64Strict(pdfBase64) {
  const b64 = String(pdfBase64 || '').trim();
  if (!b64) throw new Error('pdfBase64 is empty.');
  const estimatedBytes = Math.ceil((b64.length * 3) / 4);
  if (estimatedBytes > MAX_DECODED_BYTES) {
    throw new Error(`Decoded PDF exceeds ${MAX_DECODED_BYTES} bytes limit.`);
  }
  const buf = Buffer.from(b64, 'base64');
  if (buf.length > MAX_DECODED_BYTES) {
    throw new Error(`Decoded PDF exceeds ${MAX_DECODED_BYTES} bytes limit.`);
  }
  return new Uint8Array(buf);
}

async function parseStatementInput(args = {}) {
  const fileName = typeof args.fileName === 'string' && args.fileName.trim() ? args.fileName.trim() : undefined;
  const csvOrJsonText = typeof args.csvOrJsonText === 'string' ? args.csvOrJsonText : '';
  const pdfBase64 = typeof args.pdfBase64 === 'string' ? args.pdfBase64 : '';

  if (pdfBase64.trim()) {
    const bytes = decodePdfBase64Strict(pdfBase64);
    const text = await extractTextFromPdfBytes(bytes);
    const name = fileName || 'invoice.pdf';
    const parsed = parseInvoicePdfText(text, name);
    return { records: parsed.records, sources: [{ name, format: parsed.format, rowCount: parsed.records.length }] };
  }

  if (csvOrJsonText.trim()) {
    const trimmed = csvOrJsonText.trim();
    const looksJson =
      (fileName && /\.(json|jsonl)$/i.test(fileName)) || trimmed.startsWith('{') || trimmed.startsWith('[');
    const name = fileName || (looksJson ? 'usage.json' : 'usage.csv');
    const parsed = looksJson ? parseJsonUsage(csvOrJsonText, name) : parseCsvUsage(csvOrJsonText, name);
    return { records: parsed.records, sources: [{ name, format: parsed.format, rowCount: parsed.records.length }] };
  }

  throw new Error('Provide either csvOrJsonText or pdfBase64.');
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export function madAnomalyAudit(dailySpend, thresholdZ = 3.5) {
  if (!Array.isArray(dailySpend) || dailySpend.length === 0) {
    return { ok: false, error: 'EMPTY_SERIES' };
  }
  const nums = dailySpend.map(Number);
  if (nums.some((n) => !Number.isFinite(n))) {
    return { ok: false, error: 'NON_NUMERIC_SERIES' };
  }
  const med = median(nums);
  const deviations = nums.map((x) => Math.abs(x - med));
  const mad = median(deviations) || 1e-6;
  const anomalies = [];
  for (let idx = 0; idx < nums.length; idx++) {
    const modZ = (0.6745 * (nums[idx] - med)) / mad;
    if (modZ > thresholdZ) {
      anomalies.push({
        day_index: idx,
        spend_usd: nums[idx],
        modified_z: Number(modZ.toFixed(2)),
      });
    }
  }
  return {
    ok: true,
    median_usd: Number(med.toFixed(4)),
    mad_usd: Number(mad.toFixed(4)),
    anomaly_count: anomalies.length,
    anomalies,
    recommended_daily_cap_usd: Number((med * 2.0).toFixed(2)),
    billing_charged: false,
  };
}

export async function runToolCall(name, args = {}) {
  if (name === 'agentbill_audit_spend') {
    const threshold = typeof args.threshold_z === 'number' ? args.threshold_z : 3.5;
    const res = madAnomalyAudit(args.daily_spend, threshold);
    if (!res.ok) throw new Error(res.error);
    return res;
  }

  const { records, sources } = await parseStatementInput(args);
  if (!records || records.length === 0) {
    throw new Error('No billable usage records parsed from input.');
  }

  if (name === 'agentbill_audit_content') {
    const z = typeof args.zThreshold === 'number' ? args.zThreshold : 3.5;
    const report = analyzeBillingForensics(records, sources, z);
    const sim = simulateOptimizations(report, {
      targetCacheHitRatePct: 60,
      simpleCallRoutingPct: 50,
      enableCircuitBreaker: true,
    });
    return {
      auditHash: report.auditHash,
      dateRange: report.dateRange,
      totalRecords: report.totalRecords,
      totalBilledUsd: report.totalBilledUsd,
      baselineDailyMedianUsd: report.baselineDailyMedianUsd,
      totalExcessAnomalyUsd: report.totalExcessAnomalyUsd,
      reconciliationDeltaUsd: report.reconciliationDeltaUsd,
      incidents: report.incidents,
      providers: report.providers,
      projectedSavings: {
        totalUsd: sim.totalProjectedSavingsUsd,
        savingsPct: sim.savingsPct,
        annualizedUsd: sim.annualizedSavingsUsd,
      },
      disputeLetterText: report.disputeLetterText,
    };
  }

  if (name === 'agentbill_generate_dispute_pdf') {
    const report = analyzeBillingForensics(records, sources);
    const sim = simulateOptimizations(report, {
      targetCacheHitRatePct: 60,
      simpleCallRoutingPct: 50,
      enableCircuitBreaker: true,
    });
    const bytes = await buildDisputeEvidencePdf(report, sim);
    return {
      status: 'created',
      mimeType: 'application/pdf',
      bytes: bytes.length,
      auditHash: report.auditHash,
      incidentsCount: report.incidents.length,
      totalExcessAnomalyUsd: report.totalExcessAnomalyUsd,
      pdfBase64: Buffer.from(bytes).toString('base64'),
    };
  }

  if (name === 'agentbill_generate_client_invoices') {
    const report = analyzeBillingForensics(records, sources);
    const profile = {
      ...DEFAULT_AGENCY_PROFILE,
      agencyName:
        typeof args.agencyName === 'string' && args.agencyName.trim()
          ? args.agencyName.trim()
          : DEFAULT_AGENCY_PROFILE.agencyName,
      defaultMarkupPct:
        typeof args.markupPct === 'number' ? args.markupPct : DEFAULT_AGENCY_PROFILE.defaultMarkupPct,
      defaultRetainerUsd:
        typeof args.retainerUsd === 'number' ? args.retainerUsd : DEFAULT_AGENCY_PROFILE.defaultRetainerUsd,
      hideRawApiCost: typeof args.hideRawApiCost === 'boolean' ? args.hideRawApiCost : true,
    };
    const invoices = buildClientInvoices(report, profile);
    const created = [];
    for (const inv of invoices) {
      const bytes = await buildClientInvoicePdf(inv, profile);
      created.push({
        client: inv.displayName,
        invoiceNumber: inv.invoiceNumber,
        rawApiCostUsd: inv.rawApiCostUsd,
        totalDueUsd: inv.totalDueUsd,
        effectiveMarginPct: inv.effectiveMarginPct,
        bytes: bytes.length,
        pdfBase64: Buffer.from(bytes).toString('base64'),
      });
    }
    return { status: 'created', count: created.length, invoices: created };
  }

  if (name === 'agentbill_generate_fix_configs') {
    const report = analyzeBillingForensics(records, sources);
    const sim = simulateOptimizations(report, {
      targetCacheHitRatePct: 60,
      simpleCallRoutingPct: 50,
      enableCircuitBreaker: true,
    });
    return {
      status: 'created',
      projectedSavingsUsd: sim.totalProjectedSavingsUsd,
      files: {
        'agentbill-guard.ts': sim.guardrailTsCode,
        'litellm-guard.yaml': sim.litellmYamlConfig,
        'n8n-circuit-breaker.json': sim.n8nCodeNodeJson,
      },
    };
  }

  throw new Error(`Unknown tool: ${name}`);
}

export async function handleMcpRequest(req) {
  if (!req || typeof req !== 'object') {
    return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
  }
  const method = req.method || '';
  const reqId = req.id;
  const params = req.params || {};

  if (method === 'notifications/initialized') {
    return null;
  }
  if (method === 'ping') {
    return { jsonrpc: '2.0', id: reqId, result: {} };
  }
  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id: reqId,
      result: {
        protocolVersion: params.protocolVersion || '2024-11-05',
        serverInfo: { name: 'agentbill-mcp', version: '2.0.0' },
        capabilities: { tools: {} },
      },
    };
  }
  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id: reqId, result: { tools: TOOLS } };
  }
  if (method === 'tools/call') {
    const toolName = String(params.name || '');
    const toolArgs = params.arguments || {};
    const known = TOOLS.some((t) => t.name === toolName);
    if (!known) {
      return { jsonrpc: '2.0', id: reqId, error: { code: -32601, message: `Unknown tool: ${toolName}` } };
    }
    try {
      const data = await runToolCall(toolName, toolArgs);
      return {
        jsonrpc: '2.0',
        id: reqId,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data) }],
          isError: false,
        },
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id: reqId,
        result: {
          content: [{ type: 'text', text: JSON.stringify({ ok: false, error: err instanceof Error ? err.message : String(err) }) }],
          isError: true,
        },
      };
    }
  }
  if (reqId === undefined || reqId === null) {
    return null;
  }
  return {
    jsonrpc: '2.0',
    id: reqId,
    error: { code: -32601, message: `Unsupported method: ${method}` },
  };
}
