import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleMcpRequest, runToolCall, SAMPLE_INCIDENT_CSV } from './mcp_core.mjs';

const MAX_BODY_BYTES = 10 * 1024 * 1024; // 10 MB

function sendJson(res, statusCode, payload) {
  const body = payload === null ? '' : JSON.stringify(payload);
  res.writeHead(statusCode, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization, x-api-key',
  });
  res.end(body);
}

function readBodyLimited(req, limitBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let aborted = false;
    req.on('data', (chunk) => {
      if (aborted) return;
      total += chunk.length;
      if (total > limitBytes) {
        aborted = true;
        const err = new Error('PAYLOAD_TOO_LARGE');
        err.statusCode = 413;
        reject(err);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!aborted) resolve(Buffer.concat(chunks).toString('utf-8'));
    });
    req.on('error', (err) => {
      if (!aborted) reject(err);
    });
  });
}

export function createServer() {
  return http.createServer(async (req, res) => {
    const urlPath = new URL(req.url || '/', 'http://127.0.0.1').pathname;

    if (req.method === 'OPTIONS') {
      sendJson(res, 204, null);
      return;
    }

    if (req.method === 'GET' && (urlPath === '/' || urlPath === '/health')) {
      sendJson(res, 200, {
        status: 'ok',
        service: 'agentbill-mcp',
        version: '2.0.0',
        tools: 5,
        transport: 'streamable-http-mcp',
      });
      return;
    }

    if (req.method === 'POST' && urlPath === '/mcp') {
      let raw;
      try {
        raw = await readBodyLimited(req, MAX_BODY_BYTES);
      } catch (err) {
        if (err && err.statusCode === 413) {
          sendJson(res, 413, { ok: false, error: 'Request body exceeds 10 MB limit' });
        } else {
          sendJson(res, 400, { ok: false, error: 'Failed to read request body' });
        }
        return;
      }

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        sendJson(res, 400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
        return;
      }

      const resp = await handleMcpRequest(parsed);
      if (resp === null) {
        sendJson(res, 202, null);
      } else {
        sendJson(res, 200, resp);
      }
      return;
    }

    sendJson(res, 404, { ok: false, error: 'Not Found' });
  });
}

async function runApifyBatchMode() {
  const apiBase = (process.env.APIFY_API_BASE_URL || 'https://api.apify.com').replace(/\/+$/, '');
  const kvsId = process.env.APIFY_DEFAULT_KEY_VALUE_STORE_ID || '';
  const datasetId = process.env.APIFY_DEFAULT_DATASET_ID || '';
  const token = process.env.APIFY_TOKEN || '';

  let actorInput = {};
  if (kvsId && token) {
    try {
      const r = await fetch(`${apiBase}/v2/key-value-stores/${kvsId}/records/INPUT?token=${encodeURIComponent(token)}`);
      if (r.ok) {
        const txt = await r.text();
        if (txt.trim()) actorInput = JSON.parse(txt);
      }
    } catch {
      actorInput = {};
    }
  }

  let output;
  if (Array.isArray(actorInput.daily_spend) && !actorInput.csvOrJsonText && !actorInput.pdfBase64) {
    output = await runToolCall('agentbill_audit_spend', actorInput);
  } else {
    const args = { ...actorInput };
    if (!args.csvOrJsonText && !args.pdfBase64) {
      args.csvOrJsonText = SAMPLE_INCIDENT_CSV;
      args.fileName = 'sample-incident.csv';
    }
    output = await runToolCall('agentbill_audit_content', args);
  }

  if (datasetId && token) {
    await fetch(`${apiBase}/v2/datasets/${datasetId}/items?token=${encodeURIComponent(token)}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify([output]),
    });
  } else {
    process.stdout.write(JSON.stringify(output) + '\n');
  }
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  if (process.env.APIFY_IS_AT_HOME === '1' && process.env.APIFY_META_ORIGIN !== 'STANDBY') {
    runApifyBatchMode()
      .then(() => process.exit(0))
      .catch((err) => {
        console.error(err);
        process.exit(1);
      });
  } else {
    const port = Number(process.env.ACTOR_WEB_SERVER_PORT || process.env.PORT || 4321);
    const server = createServer();
    server.listen(port, '0.0.0.0', () => {
      console.log(`agentbill-mcp HTTP server listening on :${port}`);
    });
  }
}
