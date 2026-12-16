// P8 Revenue Wave: Zero-dependency Cloudflare Worker for Paddle Billing Webhooks & License Key Provisioning
// Works identically in Cloudflare Workers runtime and Node.js 22+ (for local E2E testing).

const PRODUCT_PREFIX_MAP = {
  pro_01m9ytzmwd2amqwp5z2742cm8r: { code: "zugferd", prefix: "ZF-PRO-" },
  pro_01m9yv010cyfdn513ywq8z8gps: { code: "pdfua", prefix: "UA-PRO-" },
  pro_01m9zdqv6dvg8a1cvm7n1z8k12: { code: "meshforge", prefix: "MF-PRO-" },
  tonggwapass_pro: { code: "tonggwapass", prefix: "TP-PRO-" },
  meshforge_pro: { code: "meshforge", prefix: "MF-PRO-" },
};

const memoryStore = new Map();

function getStore(env) {
  if (env && env.LICENSES_KV) {
    return {
      async get(k) {
        const raw = await env.LICENSES_KV.get(k);
        return raw ? JSON.parse(raw) : null;
      },
      async put(k, v) {
        await env.LICENSES_KV.put(k, JSON.stringify(v));
      },
    };
  }
  return {
    async get(k) {
      return memoryStore.get(k) || null;
    },
    async put(k, v) {
      memoryStore.set(k, v);
    },
  };
}

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function constantTimeEqualHex(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyPaddleSignature(rawBody, signatureHeader, secret, toleranceSec = 300, nowSec = null) {
  if (!signatureHeader || !secret) return { valid: false, reason: "MISSING_HEADER_OR_SECRET" };
  let tsStr = null;
  const h1List = [];
  for (const part of signatureHeader.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith("ts=")) tsStr = trimmed.slice(3);
    else if (trimmed.startsWith("h1=")) h1List.push(trimmed.slice(3));
  }
  if (!tsStr || h1List.length === 0) return { valid: false, reason: "MALFORMED_SIGNATURE" };
  const tsVal = Number(tsStr);
  if (!Number.isInteger(tsVal)) return { valid: false, reason: "INVALID_TIMESTAMP" };
  const now = nowSec !== null ? nowSec : Math.floor(Date.now() / 1000);
  if (toleranceSec >= 0 && Math.abs(now - tsVal) > toleranceSec) {
    return { valid: false, reason: "REPLAY_WINDOW_EXCEEDED" };
  }

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signedBytes = enc.encode(`${tsStr}:${rawBody}`);
  const mac = await crypto.subtle.sign("HMAC", key, signedBytes);
  const expectedHex = toHex(mac);

  for (const sig of h1List) {
    if (constantTimeEqualHex(sig.toLowerCase(), expectedHex.toLowerCase())) {
      return { valid: true, reason: "VERIFIED", timestamp: tsVal };
    }
  }
  return { valid: false, reason: "SIGNATURE_MISMATCH" };
}

async function generateDeterministicKey(prefix, subscriptionOrTxId, secret) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret || "p8_default_key_salt"),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(`${prefix}:${subscriptionOrTxId}`));
  const hex = toHex(mac).slice(0, 24).toUpperCase();
  return `${prefix}${hex.slice(0, 6)}-${hex.slice(6, 12)}-${hex.slice(12, 18)}`;
}

function resolveProduct(payload) {
  const items = payload?.data?.items || [];
  for (const item of items) {
    const pid = item?.price?.product_id || item?.product?.id;
    if (pid && PRODUCT_PREFIX_MAP[pid]) return PRODUCT_PREFIX_MAP[pid];
  }
  const customProduct = payload?.data?.custom_data?.product_code;
  if (customProduct) {
    for (const entry of Object.values(PRODUCT_PREFIX_MAP)) {
      if (entry.code === customProduct) return entry;
    }
  }
  return PRODUCT_PREFIX_MAP.pro_01m9ytzmwd2amqwp5z2742cm8r;
}

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type, x-api-key, paddle-signature",
    },
  });
}

export async function handleRequest(request, env = {}) {
  if (request.method === "OPTIONS") return jsonResponse({ ok: true }, 204);
  const url = new URL(request.url);
  const store = getStore(env);

  if (url.pathname === "/health" && request.method === "GET") {
    return jsonResponse({
      ok: true,
      service: "p8-paddle-license-worker",
      kv_bound: Boolean(env && env.LICENSES_KV),
      products: Object.keys(PRODUCT_PREFIX_MAP).filter((k) => k.startsWith("pro_")),
    });
  }

  if (url.pathname === "/webhooks/paddle" && request.method === "POST") {
    const rawBody = await request.text();
    const sigHeader = request.headers.get("paddle-signature") || request.headers.get("Paddle-Signature");
    const secret = env.PADDLE_WEBHOOK_SECRET || "";
    const check = await verifyPaddleSignature(rawBody, sigHeader, secret);
    if (!check.valid) {
      return jsonResponse({ ok: false, error: check.reason }, 401);
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ ok: false, error: "INVALID_JSON" }, 400);
    }

    const eventType = payload.event_type || "unknown";
    const txId = payload?.data?.id || "";
    const subId = payload?.data?.subscription_id || txId || "sub_unknown";
    const product = resolveProduct(payload);
    const licenseKey = await generateDeterministicKey(product.prefix, subId, env.LICENSE_SIGNING_SECRET || secret);

    const activeEvents = new Set(["transaction.completed", "subscription.activated", "subscription.created", "subscription.resumed"]);
    const inactiveEvents = new Set(["subscription.canceled", "subscription.paused", "subscription.past_due"]);

    let status = "active";
    if (inactiveEvents.has(eventType)) {
      status = eventType.split(".")[1];
    } else if (!activeEvents.has(eventType)) {
      const existing = await store.get(`key:${licenseKey}`);
      status = existing ? existing.status : "active";
    }

    const record = {
      license_key: licenseKey,
      subscription_id: subId,
      transaction_id: txId || null,
      product_code: product.code,
      status,
      event_type: eventType,
      updated_at: new Date().toISOString(),
    };
    await store.put(`key:${licenseKey}`, record);
    await store.put(`sub:${subId}`, record);
    if (txId) {
      await store.put(`tx:${txId}`, record);
    }

    return jsonResponse({
      ok: true,
      received: true,
      event_type: eventType,
      product_code: product.code,
      license_key: licenseKey,
      status,
    });
  }

  if (url.pathname === "/v1/license/lookup" && request.method === "GET") {
    const tx = (url.searchParams.get("tx") || "").trim();
    const sub = (url.searchParams.get("sub") || "").trim();
    if (!tx && !sub) return jsonResponse({ found: false, error: "MISSING_TX_OR_SUB" }, 400);
    const record = (tx ? await store.get(`tx:${tx}`) : null) || (sub ? await store.get(`sub:${sub}`) : null);
    if (!record) return jsonResponse({ found: false, status: "pending" }, 404);
    return jsonResponse({
      found: true,
      license_key: record.license_key,
      product_code: record.product_code,
      status: record.status,
      updated_at: record.updated_at,
    });
  }

  if (url.pathname === "/v1/license/verify" && (request.method === "POST" || request.method === "GET")) {
    let key = url.searchParams.get("key") || "";
    let expectedProduct = url.searchParams.get("product") || "";
    if (request.method === "POST") {
      try {
        const body = await request.json();
        key = body.license_key || body.key || key;
        expectedProduct = body.product_code || body.product || expectedProduct;
      } catch {
        return jsonResponse({ valid: false, error: "INVALID_JSON" }, 400);
      }
    }
    if (!key) return jsonResponse({ valid: false, error: "MISSING_LICENSE_KEY" }, 400);

    const record = await store.get(`key:${key.trim()}`);
    if (!record) return jsonResponse({ valid: false, status: "not_found" }, 404);
    if (expectedProduct && record.product_code !== expectedProduct) {
      return jsonResponse({ valid: false, status: "product_mismatch", product_code: record.product_code }, 403);
    }
    const valid = record.status === "active";
    return jsonResponse({
      valid,
      status: record.status,
      product_code: record.product_code,
      subscription_id: record.subscription_id,
      updated_at: record.updated_at,
    }, valid ? 200 : 403);
  }

  return jsonResponse({ ok: false, error: "NOT_FOUND" }, 404);
}

export default {
  fetch: handleRequest,
};
