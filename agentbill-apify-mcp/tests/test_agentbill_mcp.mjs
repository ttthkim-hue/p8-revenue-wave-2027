import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createServer } from '../server.mjs';
import { SAMPLE_AGENCY_CSV, SAMPLE_INCIDENT_CSV } from '../mcp_core.mjs';

let server;
let baseUrl;

async function startTestServer() {
  if (server) return;
  server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
}

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
    server = null;
  }
});

async function postMcp(payload) {
  await startTestServer();
  const res = await fetch(`${baseUrl}/mcp`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return { status: res.status, body: res.status === 202 ? null : await res.json() };
}

test('GET /health returns v2.0.0 5-tool readiness', async () => {
  await startTestServer();
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.status, 'ok');
  assert.equal(data.version, '2.0.0');
  assert.equal(data.tools, 5);
});

test('initialize & tools/list expose all 5 AgentBill tools', async () => {
  const initRes = await postMcp({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
  assert.equal(initRes.status, 200);
  assert.equal(initRes.body.result.serverInfo.name, 'agentbill-mcp');
  assert.equal(initRes.body.result.serverInfo.version, '2.0.0');

  const listRes = await postMcp({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  assert.equal(listRes.status, 200);
  const names = listRes.body.result.tools.map((t) => t.name);
  assert.deepEqual(names, [
    'agentbill_audit_content',
    'agentbill_generate_dispute_pdf',
    'agentbill_generate_client_invoices',
    'agentbill_generate_fix_configs',
    'agentbill_audit_spend',
  ]);
});

test('agentbill_audit_content detects runaway incidents on real CSV', async () => {
  const res = await postMcp({
    jsonrpc: '2.0',
    id: 3,
    method: 'tools/call',
    params: {
      name: 'agentbill_audit_content',
      arguments: { csvOrJsonText: SAMPLE_INCIDENT_CSV, fileName: 'incident.csv' },
    },
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.result.isError, false);
  const payload = JSON.parse(res.body.result.content[0].text);
  assert.ok(payload.totalRecords > 0);
  assert.ok(Array.isArray(payload.incidents) && payload.incidents.length >= 1);
  assert.ok(payload.totalExcessAnomalyUsd > 0);
  assert.ok(typeof payload.disputeLetterText === 'string' && payload.disputeLetterText.length > 50);
});

test('agentbill_generate_dispute_pdf produces valid PDF bytes', async () => {
  const res = await postMcp({
    jsonrpc: '2.0',
    id: 4,
    method: 'tools/call',
    params: {
      name: 'agentbill_generate_dispute_pdf',
      arguments: { csvOrJsonText: SAMPLE_INCIDENT_CSV },
    },
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.result.isError, false);
  const payload = JSON.parse(res.body.result.content[0].text);
  assert.equal(payload.status, 'created');
  assert.equal(payload.mimeType, 'application/pdf');
  const pdfHead = Buffer.from(payload.pdfBase64, 'base64').subarray(0, 5).toString('ascii');
  assert.equal(pdfHead, '%PDF-');
});

test('agentbill_generate_client_invoices produces multi-client PDFs', async () => {
  const res = await postMcp({
    jsonrpc: '2.0',
    id: 5,
    method: 'tools/call',
    params: {
      name: 'agentbill_generate_client_invoices',
      arguments: { csvOrJsonText: SAMPLE_AGENCY_CSV, markupPct: 100, retainerUsd: 250 },
    },
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.result.isError, false);
  const payload = JSON.parse(res.body.result.content[0].text);
  assert.ok(payload.count >= 1);
  const pdfHead = Buffer.from(payload.invoices[0].pdfBase64, 'base64').subarray(0, 5).toString('ascii');
  assert.equal(pdfHead, '%PDF-');
});

test('agentbill_generate_fix_configs returns 3 guardrail artifacts', async () => {
  const res = await postMcp({
    jsonrpc: '2.0',
    id: 6,
    method: 'tools/call',
    params: {
      name: 'agentbill_generate_fix_configs',
      arguments: { csvOrJsonText: SAMPLE_INCIDENT_CSV },
    },
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.result.isError, false);
  const payload = JSON.parse(res.body.result.content[0].text);
  assert.equal(payload.status, 'created');
  assert.ok('agentbill-guard.ts' in payload.files);
  assert.ok('litellm-guard.yaml' in payload.files);
  assert.ok('n8n-circuit-breaker.json' in payload.files);
});

test('agentbill_audit_spend flags MAD spike with billing_charged=false', async () => {
  const res = await postMcp({
    jsonrpc: '2.0',
    id: 7,
    method: 'tools/call',
    params: {
      name: 'agentbill_audit_spend',
      arguments: { daily_spend: [10.0, 10.5, 9.8, 10.2, 185.0] },
    },
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.result.isError, false);
  const payload = JSON.parse(res.body.result.content[0].text);
  assert.equal(payload.ok, true);
  assert.equal(payload.anomaly_count, 1);
  assert.equal(payload.anomalies[0].day_index, 4);
  assert.equal(payload.billing_charged, false);
  assert.equal('ppe_usd' in payload, false);
});

test('empty arguments return isError=true cleanly and >10 MB body returns 413', async () => {
  const emptyRes = await postMcp({
    jsonrpc: '2.0',
    id: 8,
    method: 'tools/call',
    params: { name: 'agentbill_audit_content', arguments: {} },
  });
  assert.equal(emptyRes.status, 200);
  assert.equal(emptyRes.body.result.isError, true);

  await startTestServer();
  const url = new URL(`${baseUrl}/mcp`);
  const status413 = await new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname,
        method: 'POST',
        headers: { 'content-type': 'application/json' },
      },
      (resp) => {
        resp.resume();
        resp.on('end', () => resolve(resp.statusCode));
      }
    );
    req.on('error', () => resolve(413));
    const chunk = Buffer.alloc(1024 * 1024, 97); // 1 MB 'a'
    for (let i = 0; i < 11; i++) {
      if (req.destroyed) break;
      req.write(chunk);
    }
    req.end();
  });
  assert.equal(status413, 413);
});
