// P8 Revenue Wave v2.1.0: Zero-dependency Cloudflare Worker for Paddle Billing Webhooks,
// Instant Key Provisioning, HMAC-Signed R2 Bundle Downloads, Transactional Email, and Owner Alerts.
// Works identically in Cloudflare Workers runtime and Node.js 22+ (for local E2E testing).

const PRO_BUNDLE_FILES = {
  windows_x64: { filename: "meshforge_rs_v110_pro_windows_x64.zip", label: "Windows x64" },
  macos_arm64: { filename: "meshforge_rs_v110_pro_macos_arm64.zip", label: "macOS Apple Silicon (arm64)" },
  linux_x64: { filename: "meshforge_rs_v110_pro_linux_x64.zip", label: "Linux x64" },
};

const ELIGIBLE_DOWNLOAD_PRODUCTS = new Set(["meshforge", "meshforge_indie"]);
const RECENT_EVENTS_MAX = 50;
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

async function hmacSha256Hex(secret, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return toHex(mac);
}

function getSigningSecret(env) {
  if (!env) return "";
  return String(env.LICENSE_SIGNING_SECRET || env.PADDLE_WEBHOOK_SECRET || "");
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

  const expectedHex = await hmacSha256Hex(secret, `${tsStr}:${rawBody}`);
  for (const sig of h1List) {
    if (constantTimeEqualHex(sig.toLowerCase(), expectedHex.toLowerCase())) {
      return { valid: true, reason: "VERIFIED", timestamp: tsVal };
    }
  }
  return { valid: false, reason: "SIGNATURE_MISMATCH" };
}

async function generateDeterministicKey(prefix, entityId, secret) {
  const hex = (await hmacSha256Hex(secret, `${prefix}:${entityId}`)).slice(0, 24).toUpperCase();
  return `${prefix}${hex.slice(0, 6)}-${hex.slice(6, 12)}-${hex.slice(12, 18)}`;
}

async function signDownloadToken(platform, licenseKey, exp, signingSecret) {
  return hmacSha256Hex(signingSecret, `${platform}:${licenseKey}:${exp}`);
}

function resolveProduct(payload, env = {}) {
  const teamProductId = env.MESHFORGE_TEAM_PRODUCT_ID || "pro_01m9zdqv6dvg8a1cvm7n1z8k12";
  const teamPriceId = env.MESHFORGE_TEAM_PRICE_ID || "pri_01m9zdtdrgpq7mxf19v84xa9yj";
  const indieProductId = env.MESHFORGE_INDIE_PRODUCT_ID || "";
  const indiePriceId = env.MESHFORGE_INDIE_PRICE_ID || "";

  const TEAM = { code: "meshforge", prefix: "MF-PRO-", billing_type: "subscription", label: "MeshForge Pro Team", retired: false };
  const INDIE = { code: "meshforge_indie", prefix: "MF-IND-", billing_type: "one_time", label: "MeshForge-RS Pro Indie", retired: false };
  const RETIRED_ZUG = { code: "zugferd", prefix: "ZF-PRO-", billing_type: "subscription", label: "Retired ZUGFeRD", retired: true };
  const RETIRED_PDFUA = { code: "pdfua", prefix: "UA-PRO-", billing_type: "subscription", label: "Retired PDF/UA", retired: true };

  const items = payload?.data?.items || [];
  for (const item of items) {
    const priceId = item?.price?.id || "";
    if (indiePriceId && priceId === indiePriceId) return INDIE;
    if (priceId && priceId === teamPriceId) return TEAM;

    const pid = item?.price?.product_id || item?.product?.id || "";
    if (indieProductId && pid === indieProductId) return INDIE;
    if (pid && pid === teamProductId) return TEAM;
    if (pid === "pro_01m9ytzmwd2amqwp5z2742cm8r") return RETIRED_ZUG;
    if (pid === "pro_01m9yv010cyfdn513ywq8z8gps") return RETIRED_PDFUA;
  }

  if (items.length > 0) return null;

  const customProduct = payload?.data?.custom_data?.product_code;
  if (customProduct === "meshforge") return TEAM;
  if (customProduct === "meshforge_indie") return INDIE;
  if (customProduct === "zugferd") return RETIRED_ZUG;
  if (customProduct === "pdfua") return RETIRED_PDFUA;

  return null;
}

async function buildDownloadsPayload(origin, licenseKey, productCode, env, ttlSec = 3600) {
  const signingSecret = getSigningSecret(env);
  if (!env || !env.PRO_BUNDLES || !signingSecret || !ELIGIBLE_DOWNLOAD_PRODUCTS.has(productCode)) {
    return { downloads_ready: false, files: [] };
  }
  const exp = Math.floor(Date.now() / 1000) + ttlSec;
  const expiresAt = new Date(exp * 1000).toISOString();
  const files = await Promise.all(
    Object.entries(PRO_BUNDLE_FILES).map(async ([platform, meta]) => {
      const sig = await signDownloadToken(platform, licenseKey, exp, signingSecret);
      return {
        platform,
        label: meta.label,
        filename: meta.filename,
        url: `${origin}/v1/downloads/${platform}?key=${encodeURIComponent(licenseKey)}&exp=${exp}&sig=${sig}`,
      };
    })
  );
  return {
    downloads_ready: true,
    expires_at: expiresAt,
    expires_in_sec: ttlSec,
    files,
  };
}

async function saveRecordIndices(store, record, subId, txId) {
  await store.put(`key:${record.license_key}`, record);
  if (subId) await store.put(`sub:${subId}`, record);
  if (txId) await store.put(`tx:${txId}`, record);
}

function extractCustomerEmail(data) {
  return String(
    data?.customer?.email ||
      data?.billing_details?.email ||
      data?.custom_data?.customer_email ||
      ""
  ).trim();
}

async function sendResendFulfillmentEmail(env, fetchImpl, customerEmail, licenseKey, productLabel, downloads24h) {
  const dlBlock = downloads24h.downloads_ready
    ? downloads24h.files.map((f) => `- ${f.label} (${f.filename}): ${f.url}`).join("\n")
    : "- Private Pro bundle download links are fulfilled via https://meshforge-wasm-pseo.pages.dev/#license-verify or email within 1 business day.";
  const textBody = [
    `Thank you for purchasing ${productLabel}!`,
    ``,
    `Your MeshForge License Key: ${licenseKey}`,
    `Verify anytime: https://meshforge-wasm-pseo.pages.dev/#license-verify`,
    ``,
    `Download Links (valid 24 hours; regenerate 1-hour links anytime at #license-verify):`,
    dlBlock,
    ``,
    `Support: ttthkim@gmail.com (MeshForge Studio, 14-day refund policy via Paddle)`,
  ].join("\n");

  const res = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [customerEmail],
      subject: `[MeshForge Studio] Your ${productLabel} License Key & Bundle Links`,
      text: textBody,
    }),
  });
  return res.ok;
}

function maskEntityRef(entityId) {
  const s = String(entityId || "").trim();
  if (!s) return "unknown";
  return s.length > 8 ? `...${s.slice(-8)}` : s;
}

function checkAdminAuth(request, env) {
  const token = String((env && env.ADMIN_API_TOKEN) || "").trim();
  if (!token) return { ok: false, status: 503, error: "ADMIN_TOKEN_NOT_CONFIGURED" };
  const provided = String(request.headers.get("x-admin-token") || "").trim();
  if (!provided || !constantTimeEqualHex(provided, token)) {
    return { ok: false, status: 401, error: "UNAUTHORIZED" };
  }
  return { ok: true };
}

function emptySummary() {
  return {
    paid_count: 0,
    refund_count: 0,
    cancel_count: 0,
    by_product: { meshforge: 0, meshforge_indie: 0 },
    last_event_at: null,
  };
}

async function recordEventAndSummary(store, eventEntry, flags = {}) {
  const existingEvents = await store.get("events:recent");
  const list = Array.isArray(existingEvents) ? existingEvents : [];
  const nextEvents = [eventEntry, ...list].slice(0, RECENT_EVENTS_MAX);
  await store.put("events:recent", nextEvents);

  const rawSummary = await store.get("metrics:summary");
  const summary = rawSummary && typeof rawSummary === "object" ? { ...emptySummary(), ...rawSummary } : emptySummary();
  summary.by_product = { meshforge: 0, meshforge_indie: 0, ...(summary.by_product || {}) };
  if (flags.isNewPaid) {
    summary.paid_count = Number(summary.paid_count || 0) + 1;
    if (eventEntry.product_code) {
      summary.by_product[eventEntry.product_code] = Number(summary.by_product[eventEntry.product_code] || 0) + 1;
    }
  }
  if (flags.isNewRefund) summary.refund_count = Number(summary.refund_count || 0) + 1;
  if (flags.isNewCancel) summary.cancel_count = Number(summary.cancel_count || 0) + 1;
  summary.last_event_at = eventEntry.ts;
  await store.put("metrics:summary", summary);
  return summary;
}

async function sendOwnerAlert(env, fetchImpl, eventEntry) {
  let alerted = false;
  const webhookUrl = String((env && env.OWNER_ALERT_WEBHOOK_URL) || "").trim();
  if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
    try {
      const text = `[P8 Revenue] ${eventEntry.event_type} | ${eventEntry.product_code} (${eventEntry.status}) | ref=${eventEntry.entity_ref} | email=${eventEntry.email_delivery || "n/a"}`;
      const res = await fetchImpl(webhookUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, service: "p8-paddle-license-worker", event: eventEntry }),
      });
      if (res && res.ok) alerted = true;
    } catch {
      // Non-fatal: webhook delivery must remain HTTP 200.
    }
  }
  const ownerEmail = String((env && env.OWNER_ALERT_EMAIL) || "").trim();
  if (env && env.RESEND_API_KEY && env.EMAIL_FROM && ownerEmail) {
    try {
      const textBody = [
        `P8 Revenue Event: ${eventEntry.event_type}`,
        `Product: ${eventEntry.product_code} (${eventEntry.billing_type || "unknown"})`,
        `Status: ${eventEntry.status}`,
        `Ref: ${eventEntry.entity_ref}`,
        `Customer fulfillment email: ${eventEntry.email_delivery || "n/a"}`,
        `Timestamp: ${eventEntry.ts}`,
        ``,
        `Next: Run private Pro bundle follow-up if R2 auto-delivery is not yet bound.`,
      ].join("\n");
      const res = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${env.RESEND_API_KEY}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          from: env.EMAIL_FROM,
          to: [ownerEmail],
          subject: `[P8 Revenue Alert] ${eventEntry.event_type} - ${eventEntry.product_code} (${eventEntry.status})`,
          text: textBody,
        }),
      });
      if (res && res.ok) alerted = true;
    } catch {
      // Non-fatal: webhook delivery must remain HTTP 200.
    }
  }
  return alerted;
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type, x-api-key, x-admin-token, paddle-signature",
      ...extraHeaders,
    },
  });
}

export async function handleRequest(request, env = {}, options = {}) {
  if (request.method === "OPTIONS") return jsonResponse({ ok: true }, 204);
  const url = new URL(request.url);
  const store = getStore(env);
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  if (url.pathname === "/health" && request.method === "GET") {
    return jsonResponse({
      ok: true,
      service: "p8-paddle-license-worker",
      version: "2.1.0",
      kv_bound: Boolean(env && env.LICENSES_KV),
      r2_bound: Boolean(env && env.PRO_BUNDLES),
      email_configured: Boolean(env && env.RESEND_API_KEY && env.EMAIL_FROM),
      indie_price_configured: Boolean(env && env.MESHFORGE_INDIE_PRICE_ID),
      admin_events_configured: Boolean(env && env.ADMIN_API_TOKEN),
      owner_alert_configured: Boolean(
        env &&
          ((env.OWNER_ALERT_WEBHOOK_URL && /^https:\/\//i.test(env.OWNER_ALERT_WEBHOOK_URL)) ||
            (env.RESEND_API_KEY && env.EMAIL_FROM && env.OWNER_ALERT_EMAIL))
      ),
      products: ["meshforge", "meshforge_indie"],
    });
  }

  if (url.pathname === "/v1/events/recent" && request.method === "GET") {
    const auth = checkAdminAuth(request, env);
    if (!auth.ok) {
      return jsonResponse({ ok: false, error: auth.error }, auth.status, { "cache-control": "private, no-store" });
    }
    const rawLimit = Number(url.searchParams.get("limit") || "20");
    const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(RECENT_EVENTS_MAX, Math.floor(rawLimit))) : 20;
    const eventsRaw = await store.get("events:recent");
    const events = Array.isArray(eventsRaw) ? eventsRaw.slice(0, limit) : [];
    const rawSummary = await store.get("metrics:summary");
    const summary = rawSummary && typeof rawSummary === "object" ? { ...emptySummary(), ...rawSummary } : emptySummary();
    return jsonResponse(
      { ok: true, count: events.length, events, summary },
      200,
      { "cache-control": "private, no-store" }
    );
  }

  if (url.pathname === "/v1/events/summary" && request.method === "GET") {
    const auth = checkAdminAuth(request, env);
    if (!auth.ok) {
      return jsonResponse({ ok: false, error: auth.error }, auth.status, { "cache-control": "private, no-store" });
    }
    const rawSummary = await store.get("metrics:summary");
    const summary = rawSummary && typeof rawSummary === "object" ? { ...emptySummary(), ...rawSummary } : emptySummary();
    return jsonResponse(
      { ok: true, service: "p8-paddle-license-worker", version: "2.1.0", summary },
      200,
      { "cache-control": "private, no-store" }
    );
  }

  if (url.pathname === "/webhooks/paddle" && request.method === "POST") {
    const rawBody = await request.text();
    const sigHeader = request.headers.get("paddle-signature") || request.headers.get("Paddle-Signature");
    const webhookSecret = env.PADDLE_WEBHOOK_SECRET || "";
    const check = await verifyPaddleSignature(rawBody, sigHeader, webhookSecret);
    if (!check.valid) {
      return jsonResponse({ ok: false, error: check.reason }, 401);
    }

    let payload;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ ok: false, error: "INVALID_JSON" }, 400);
    }

    const eventType = String(payload.event_type || "unknown");
    const data = payload?.data || {};
    const subId = data.subscription_id ? String(data.subscription_id) : "";
    const txId = eventType.startsWith("transaction.")
      ? String(data.id || data.transaction_id || "")
      : String(data.transaction_id || "");

    const isRefundAdjustment =
      (eventType === "adjustment.created" || eventType === "adjustment.updated") &&
      ["refund", "chargeback", "credit"].includes(String(data.action || "").toLowerCase()) &&
      String(data.status || "").toLowerCase() === "approved";
    const isRefundEvent = eventType === "transaction.refunded" || isRefundAdjustment;

    const product = resolveProduct(payload, env);

    if (isRefundEvent) {
      const existing =
        (txId ? await store.get(`tx:${txId}`) : null) ||
        (subId ? await store.get(`sub:${subId}`) : null);
      if (existing) {
        const nowIso = new Date().toISOString();
        const isNewRefund = existing.status !== "refunded";
        const updated = {
          ...existing,
          status: "refunded",
          event_type: eventType,
          updated_at: nowIso,
        };
        const eventEntry = {
          ts: nowIso,
          event_type: eventType,
          product_code: updated.product_code,
          billing_type: updated.billing_type || "subscription",
          status: "refunded",
          entity_ref: maskEntityRef(updated.transaction_id || updated.subscription_id || txId || subId),
          email_delivery: updated.email_delivery || "n/a",
        };
        await recordEventAndSummary(store, eventEntry, { isNewRefund });
        if (isNewRefund && !existing.owner_refund_alerted_at) {
          const alerted = await sendOwnerAlert(env, fetchImpl, eventEntry);
          if (alerted) updated.owner_refund_alerted_at = nowIso;
        }
        await saveRecordIndices(store, updated, updated.subscription_id, updated.transaction_id);
        return jsonResponse({
          ok: true,
          received: true,
          event_type: eventType,
          product_code: updated.product_code,
          billing_type: updated.billing_type || "subscription",
          license_key: updated.license_key,
          status: "refunded",
        });
      }
      if (!product) {
        return jsonResponse({ ok: true, ignored: true, reason: "UNKNOWN_REFUND_TARGET" });
      }
    }

    if (!product) {
      return jsonResponse({ ok: false, error: "UNKNOWN_PRODUCT" }, 422);
    }

    const activeEvents = new Set(["transaction.completed", "subscription.activated", "subscription.created", "subscription.resumed"]);
    const inactiveEvents = new Set(["subscription.canceled", "subscription.paused", "subscription.past_due"]);

    if (product.retired) {
      if (inactiveEvents.has(eventType)) {
        const existing =
          (subId ? await store.get(`sub:${subId}`) : null) ||
          (txId ? await store.get(`tx:${txId}`) : null);
        if (existing) {
          const nowIso = new Date().toISOString();
          const nextStatus = eventType.split(".")[1];
          const isNewCancel = nextStatus === "canceled" && existing.status !== "canceled";
          const canceled = {
            ...existing,
            status: nextStatus,
            event_type: eventType,
            updated_at: nowIso,
          };
          const eventEntry = {
            ts: nowIso,
            event_type: eventType,
            product_code: canceled.product_code,
            billing_type: canceled.billing_type || "subscription",
            status: nextStatus,
            entity_ref: maskEntityRef(canceled.subscription_id || canceled.transaction_id || subId || txId),
            email_delivery: canceled.email_delivery || "n/a",
          };
          await recordEventAndSummary(store, eventEntry, { isNewCancel });
          if (isNewCancel && !existing.owner_cancel_alerted_at) {
            const alerted = await sendOwnerAlert(env, fetchImpl, eventEntry);
            if (alerted) canceled.owner_cancel_alerted_at = nowIso;
          }
          await saveRecordIndices(store, canceled, canceled.subscription_id, canceled.transaction_id);
          return jsonResponse({
            ok: true,
            received: true,
            event_type: eventType,
            product_code: canceled.product_code,
            license_key: canceled.license_key,
            status: canceled.status,
          });
        }
      }
      return jsonResponse({ ok: true, ignored: true, reason: "RETIRED_PRODUCT", product_code: product.code });
    }

    const signingSecret = getSigningSecret(env);
    if (!signingSecret) {
      return jsonResponse({ ok: false, error: "MISSING_SIGNING_SECRET" }, 500);
    }

    const entityId = product.billing_type === "one_time" ? txId || subId || "tx_unknown" : subId || txId || "sub_unknown";
    const licenseKey = await generateDeterministicKey(product.prefix, entityId, signingSecret);
    const existing = await store.get(`key:${licenseKey}`);
    const existingTx = txId ? await store.get(`tx:${txId}`) : null;
    const prevStatus = existing ? existing.status : null;

    let status = "active";
    if (isRefundEvent) {
      status = "refunded";
    } else if (inactiveEvents.has(eventType)) {
      status = eventType.split(".")[1];
    } else if (!activeEvents.has(eventType)) {
      status = existing ? existing.status : "active";
    }

    const isNewPaid = eventType === "transaction.completed" && status === "active" && (txId ? !existingTx : !existing);
    const isNewRefund = status === "refunded" && prevStatus !== "refunded";
    const isNewCancel = status === "canceled" && prevStatus !== "canceled";
    const nowIso = new Date().toISOString();

    const record = {
      license_key: licenseKey,
      subscription_id: subId || (existing ? existing.subscription_id : null),
      transaction_id: txId || (existing ? existing.transaction_id : null),
      product_code: product.code,
      billing_type: product.billing_type,
      status,
      event_type: eventType,
      email_delivery: existing?.email_delivery || "skipped_unconfigured",
      email_sent_at: existing?.email_sent_at || null,
      owner_paid_alerted_at: existing?.owner_paid_alerted_at || null,
      owner_refund_alerted_at: existing?.owner_refund_alerted_at || null,
      owner_cancel_alerted_at: existing?.owner_cancel_alerted_at || null,
      updated_at: nowIso,
    };
    await saveRecordIndices(store, record, record.subscription_id, record.transaction_id);

    if (eventType === "transaction.completed" && status === "active") {
      if (existing?.email_sent_at) {
        record.email_delivery = "already_sent";
        await saveRecordIndices(store, record, record.subscription_id, record.transaction_id);
      } else {
        const customerEmail = extractCustomerEmail(data);
        if (env.RESEND_API_KEY && env.EMAIL_FROM && customerEmail) {
          try {
            const downloads24h = await buildDownloadsPayload(url.origin, licenseKey, product.code, env, 86400);
            const sentOk = await sendResendFulfillmentEmail(
              env,
              fetchImpl,
              customerEmail,
              licenseKey,
              product.label,
              downloads24h
            );
            if (sentOk) {
              record.email_delivery = "sent";
              record.email_sent_at = nowIso;
            } else {
              record.email_delivery = "failed";
            }
          } catch {
            record.email_delivery = "failed";
          }
          await saveRecordIndices(store, record, record.subscription_id, record.transaction_id);
        }
      }
    }

    const eventEntry = {
      ts: nowIso,
      event_type: eventType,
      product_code: product.code,
      billing_type: product.billing_type,
      status: record.status,
      entity_ref: maskEntityRef(txId || subId || entityId),
      email_delivery: record.email_delivery,
    };
    await recordEventAndSummary(store, eventEntry, { isNewPaid, isNewRefund, isNewCancel });

    const shouldAlert =
      (isNewPaid && !record.owner_paid_alerted_at) ||
      (isNewRefund && !record.owner_refund_alerted_at) ||
      (isNewCancel && !record.owner_cancel_alerted_at);
    if (shouldAlert) {
      const alerted = await sendOwnerAlert(env, fetchImpl, eventEntry);
      if (alerted) {
        if (isNewPaid) record.owner_paid_alerted_at = nowIso;
        if (isNewRefund) record.owner_refund_alerted_at = nowIso;
        if (isNewCancel) record.owner_cancel_alerted_at = nowIso;
        await saveRecordIndices(store, record, record.subscription_id, record.transaction_id);
      }
    }

    return jsonResponse({
      ok: true,
      received: true,
      event_type: eventType,
      product_code: product.code,
      billing_type: product.billing_type,
      license_key: licenseKey,
      status: record.status,
      email_delivery: record.email_delivery,
    });
  }

  if (url.pathname === "/v1/license/lookup" && request.method === "GET") {
    const tx = (url.searchParams.get("tx") || "").trim();
    const sub = (url.searchParams.get("sub") || "").trim();
    if (!tx && !sub) return jsonResponse({ found: false, error: "MISSING_TX_OR_SUB" }, 400);
    const record = (tx ? await store.get(`tx:${tx}`) : null) || (sub ? await store.get(`sub:${sub}`) : null);
    if (!record) return jsonResponse({ found: false, status: "pending" }, 404);
    const billingType = record.billing_type || "subscription";
    const downloads =
      record.status === "active"
        ? await buildDownloadsPayload(url.origin, record.license_key, record.product_code, env, 3600)
        : { downloads_ready: false, files: [] };
    return jsonResponse({
      found: true,
      license_key: record.license_key,
      product_code: record.product_code,
      billing_type: billingType,
      status: record.status,
      updated_at: record.updated_at,
      downloads_ready: downloads.downloads_ready,
      downloads,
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
    if (expectedProduct) {
      const matched =
        expectedProduct === "meshforge_any"
          ? ELIGIBLE_DOWNLOAD_PRODUCTS.has(record.product_code)
          : record.product_code === expectedProduct;
      if (!matched) {
        return jsonResponse({ valid: false, status: "product_mismatch", product_code: record.product_code }, 403);
      }
    }
    const valid = record.status === "active";
    const billingType = record.billing_type || "subscription";
    const downloads = valid
      ? await buildDownloadsPayload(url.origin, record.license_key, record.product_code, env, 3600)
      : { downloads_ready: false, files: [] };
    return jsonResponse(
      {
        valid,
        status: record.status,
        product_code: record.product_code,
        billing_type: billingType,
        subscription_id: record.subscription_id,
        updated_at: record.updated_at,
        downloads_ready: downloads.downloads_ready,
        downloads,
      },
      valid ? 200 : 403
    );
  }

  if (url.pathname === "/v1/license/downloads" && request.method === "GET") {
    const key = (url.searchParams.get("key") || "").trim();
    if (!key) return jsonResponse({ ok: false, error: "MISSING_LICENSE_KEY" }, 400);
    const record = await store.get(`key:${key}`);
    if (!record) return jsonResponse({ ok: false, error: "NOT_FOUND" }, 404);
    if (record.status !== "active" || !ELIGIBLE_DOWNLOAD_PRODUCTS.has(record.product_code)) {
      return jsonResponse({ ok: false, error: "LICENSE_INACTIVE", status: record.status }, 403);
    }
    const downloads = await buildDownloadsPayload(url.origin, record.license_key, record.product_code, env, 3600);
    return jsonResponse({
      ok: true,
      product_code: record.product_code,
      billing_type: record.billing_type || "subscription",
      ...downloads,
    });
  }

  const dlMatch = url.pathname.match(/^\/v1\/downloads\/([a-z0-9_]+)$/);
  if (dlMatch && request.method === "GET") {
    const platform = dlMatch[1];
    if (!Object.prototype.hasOwnProperty.call(PRO_BUNDLE_FILES, platform)) {
      return jsonResponse({ ok: false, error: "UNKNOWN_PLATFORM" }, 404);
    }
    const meta = PRO_BUNDLE_FILES[platform];
    const key = (url.searchParams.get("key") || "").trim();
    const expStr = (url.searchParams.get("exp") || "").trim();
    const sig = (url.searchParams.get("sig") || "").trim();
    if (!key || !/^\d+$/.test(expStr) || !sig) {
      return jsonResponse({ ok: false, error: "MISSING_OR_INVALID_PARAMS" }, 400);
    }
    const exp = Number(expStr);
    const now = Math.floor(Date.now() / 1000);
    if (now > exp) {
      return jsonResponse({ ok: false, error: "LINK_EXPIRED" }, 403);
    }
    const signingSecret = getSigningSecret(env);
    if (!signingSecret) {
      return jsonResponse({ ok: false, error: "SIGNING_SECRET_NOT_CONFIGURED" }, 503);
    }
    const expectedSig = await signDownloadToken(platform, key, exp, signingSecret);
    if (!constantTimeEqualHex(sig.toLowerCase(), expectedSig.toLowerCase())) {
      return jsonResponse({ ok: false, error: "INVALID_SIGNATURE" }, 403);
    }

    const record = await store.get(`key:${key}`);
    if (!record || record.status !== "active" || !ELIGIBLE_DOWNLOAD_PRODUCTS.has(record.product_code)) {
      return jsonResponse({ ok: false, error: "LICENSE_INACTIVE" }, 403);
    }
    if (!env || !env.PRO_BUNDLES) {
      return jsonResponse({ ok: false, error: "DOWNLOAD_STORAGE_NOT_CONFIGURED" }, 503);
    }
    const obj = await env.PRO_BUNDLES.get(meta.filename);
    if (!obj) {
      return jsonResponse({ ok: false, error: "BUNDLE_NOT_FOUND" }, 404);
    }
    return new Response(obj.body, {
      status: 200,
      headers: {
        "content-type": "application/zip",
        "content-disposition": `attachment; filename="${meta.filename}"`,
        "cache-control": "private, no-store",
        "access-control-allow-origin": "*",
      },
    });
  }

  return jsonResponse({ ok: false, error: "NOT_FOUND" }, 404);
}

export default {
  fetch: handleRequest,
};
