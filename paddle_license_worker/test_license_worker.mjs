import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { handleRequest } from "./worker.mjs";

function makeMockKv() {
  const m = new Map();
  return {
    async get(k) {
      return m.get(k) ?? null;
    },
    async put(k, v) {
      m.set(k, v);
    },
  };
}

function makeMockR2(filesMap) {
  return {
    async get(key) {
      if (!Object.prototype.hasOwnProperty.call(filesMap, key)) return null;
      return { body: filesMap[key] };
    },
  };
}

function signPaddle(rawBody, secret, ts = Math.floor(Date.now() / 1000)) {
  const sig = crypto.createHmac("sha256", secret).update(`${ts}:${rawBody}`).digest("hex");
  return `ts=${ts};h1=${sig}`;
}

test("1. MeshForge Pro subscription provisions MF-PRO key, verifies, cancels, revokes", async () => {
  const env = {
    LICENSES_KV: makeMockKv(),
    PADDLE_WEBHOOK_SECRET: "test_wh_secret_123",
    LICENSE_SIGNING_SECRET: "lic_sign_123",
  };
  const payload = JSON.stringify({
    event_type: "transaction.completed",
    data: {
      id: "txn_team_01",
      subscription_id: "sub_team_999",
      items: [{ price: { id: "pri_01m9zdtdrgpq7mxf19v84xa9yj", product_id: "pro_01m9zdqv6dvg8a1cvm7n1z8k12" } }],
    },
  });

  const res = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "content-type": "application/json", "paddle-signature": signPaddle(payload, env.PADDLE_WEBHOOK_SECRET) },
      body: payload,
    }),
    env
  );
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.product_code, "meshforge");
  assert.equal(data.billing_type, "subscription");
  assert.match(data.license_key, /^MF-PRO-[A-F0-9]{6}-[A-F0-9]{6}-[A-F0-9]{6}$/);

  const vRes = await handleRequest(
    new Request("https://worker.local/v1/license/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ license_key: data.license_key, product_code: "meshforge" }),
    }),
    env
  );
  assert.equal(vRes.status, 200);
  const vJson = await vRes.json();
  assert.equal(vJson.valid, true);
  assert.equal(vJson.status, "active");

  const cancelPayload = JSON.stringify({
    event_type: "subscription.canceled",
    data: {
      subscription_id: "sub_team_999",
      items: [{ price: { id: "pri_01m9zdtdrgpq7mxf19v84xa9yj", product_id: "pro_01m9zdqv6dvg8a1cvm7n1z8k12" } }],
    },
  });
  const cRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "content-type": "application/json", "paddle-signature": signPaddle(cancelPayload, env.PADDLE_WEBHOOK_SECRET) },
      body: cancelPayload,
    }),
    env
  );
  assert.equal(cRes.status, 200);

  const after = await handleRequest(
    new Request(`https://worker.local/v1/license/verify?key=${encodeURIComponent(data.license_key)}`),
    env
  );
  assert.equal(after.status, 403);
  const afterJson = await after.json();
  assert.equal(afterJson.valid, false);
  assert.equal(afterJson.status, "canceled");
});

test("2. MeshForge Indie one-time provisions MF-IND key, validates tiering, revokes on approved adjustment refund", async () => {
  const env = {
    LICENSES_KV: makeMockKv(),
    PADDLE_WEBHOOK_SECRET: "pdl_indie_sec",
    LICENSE_SIGNING_SECRET: "sign_indie_sec",
    MESHFORGE_INDIE_PRICE_ID: "pri_indie_test_29",
  };
  const payload = JSON.stringify({
    event_type: "transaction.completed",
    data: {
      id: "txn_indie_01",
      subscription_id: null,
      items: [{ price: { id: "pri_indie_test_29", product_id: "pro_indie_01" } }],
    },
  });

  const res = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "content-type": "application/json", "paddle-signature": signPaddle(payload, env.PADDLE_WEBHOOK_SECRET) },
      body: payload,
    }),
    env
  );
  assert.equal(res.status, 200);
  const d = await res.json();
  assert.equal(d.product_code, "meshforge_indie");
  assert.equal(d.billing_type, "one_time");
  assert.match(d.license_key, /^MF-IND-[A-F0-9]{6}-[A-F0-9]{6}-[A-F0-9]{6}$/);

  const okIndie = await handleRequest(
    new Request(`https://worker.local/v1/license/verify?key=${encodeURIComponent(d.license_key)}&product=meshforge_indie`),
    env
  );
  assert.equal(okIndie.status, 200);

  const okAny = await handleRequest(
    new Request(`https://worker.local/v1/license/verify?key=${encodeURIComponent(d.license_key)}&product=meshforge_any`),
    env
  );
  assert.equal(okAny.status, 200);

  const wrongTeam = await handleRequest(
    new Request(`https://worker.local/v1/license/verify?key=${encodeURIComponent(d.license_key)}&product=meshforge`),
    env
  );
  assert.equal(wrongTeam.status, 403);

  // Refund via adjustment.updated without items
  const refundPayload = JSON.stringify({
    event_type: "adjustment.updated",
    data: {
      id: "adj_01",
      transaction_id: "txn_indie_01",
      action: "refund",
      status: "approved",
    },
  });
  const refRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "content-type": "application/json", "paddle-signature": signPaddle(refundPayload, env.PADDLE_WEBHOOK_SECRET) },
      body: refundPayload,
    }),
    env
  );
  assert.equal(refRes.status, 200);
  const refJson = await refRes.json();
  assert.equal(refJson.status, "refunded");

  const afterRef = await handleRequest(
    new Request(`https://worker.local/v1/license/verify?key=${encodeURIComponent(d.license_key)}`),
    env
  );
  assert.equal(afterRef.status, 403);
  assert.equal((await afterRef.json()).status, "refunded");
});

test("3. Unknown product returns 422 and retired SKU returns ignored without issuing key", async () => {
  const env = {
    LICENSES_KV: makeMockKv(),
    PADDLE_WEBHOOK_SECRET: "sec_3",
    LICENSE_SIGNING_SECRET: "sign_3",
  };
  const unkBody = JSON.stringify({
    event_type: "transaction.completed",
    data: { id: "txn_unk", items: [{ price: { id: "pri_unknown", product_id: "pro_unknown" } }] },
  });
  const unkRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": signPaddle(unkBody, env.PADDLE_WEBHOOK_SECRET) },
      body: unkBody,
    }),
    env
  );
  assert.equal(unkRes.status, 422);

  const retBody = JSON.stringify({
    event_type: "transaction.completed",
    data: { id: "txn_ret", items: [{ price: { product_id: "pro_01m9ytzmwd2amqwp5z2742cm8r" } }] },
  });
  const retRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": signPaddle(retBody, env.PADDLE_WEBHOOK_SECRET) },
      body: retBody,
    }),
    env
  );
  assert.equal(retRes.status, 200);
  const retJson = await retRes.json();
  assert.equal(retJson.ignored, true);
  assert.equal(retJson.reason, "RETIRED_PRODUCT");
  assert.equal("license_key" in retJson, false);

  const spoofBody = JSON.stringify({
    event_type: "transaction.completed",
    data: {
      id: "txn_spoof",
      items: [{ price: { id: "pri_cheap_1usd" } }],
      custom_data: { product_code: "meshforge" },
    },
  });
  const spoofRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": signPaddle(spoofBody, env.PADDLE_WEBHOOK_SECRET) },
      body: spoofBody,
    }),
    env
  );
  assert.equal(spoofRes.status, 422);
});

test("4. Rejects invalid signature, stale replay window, and supports multi-h1 rotation", async () => {
  const env = {
    LICENSES_KV: makeMockKv(),
    PADDLE_WEBHOOK_SECRET: "rot_secret",
    LICENSE_SIGNING_SECRET: "rot_sign",
  };
  const body = JSON.stringify({
    event_type: "subscription.activated",
    data: { subscription_id: "sub_rot", items: [{ price: { id: "pri_01m9zdtdrgpq7mxf19v84xa9yj" } }] },
  });

  const badRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": "ts=1700000000;h1=deadbeef" },
      body,
    }),
    env
  );
  assert.equal(badRes.status, 401);

  const staleTs = Math.floor(Date.now() / 1000) - 900;
  const staleRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": signPaddle(body, env.PADDLE_WEBHOOK_SECRET, staleTs) },
      body,
    }),
    env
  );
  assert.equal(staleRes.status, 401);

  const ts = Math.floor(Date.now() / 1000);
  const validSig = crypto.createHmac("sha256", env.PADDLE_WEBHOOK_SECRET).update(`${ts}:${body}`).digest("hex");
  const rotRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": `ts=${ts};h1=oldrotated;h1=${validSig}` },
      body,
    }),
    env
  );
  assert.equal(rotRes.status, 200);
});

test("5. Signed R2 bundle downloads stream ZIP, block tampered/expired/unknown/refunded", async () => {
  const zipMock = new Uint8Array([80, 75, 3, 4, 1, 2, 3, 4]);
  const env = {
    LICENSES_KV: makeMockKv(),
    PRO_BUNDLES: makeMockR2({
      "meshforge_rs_v110_pro_windows_x64.zip": zipMock,
      "meshforge_rs_v110_pro_macos_arm64.zip": zipMock,
      "meshforge_rs_v110_pro_linux_x64.zip": zipMock,
    }),
    PADDLE_WEBHOOK_SECRET: "dl_wh_sec",
    LICENSE_SIGNING_SECRET: "dl_sign_sec",
  };
  const body = JSON.stringify({
    event_type: "transaction.completed",
    data: { id: "txn_dl_1", subscription_id: "sub_dl_1", custom_data: { product_code: "meshforge" } },
  });
  const whRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": signPaddle(body, env.PADDLE_WEBHOOK_SECRET) },
      body,
    }),
    env
  );
  const key = (await whRes.json()).license_key;

  const dlList = await handleRequest(new Request(`https://worker.local/v1/license/downloads?key=${encodeURIComponent(key)}`), env);
  assert.equal(dlList.status, 200);
  const dlJson = await dlList.json();
  assert.equal(dlJson.downloads_ready, true);
  assert.equal(dlJson.files.length, 3);

  const winUrl = dlJson.files.find((f) => f.platform === "windows_x64").url;
  const okZip = await handleRequest(new Request(winUrl), env);
  assert.equal(okZip.status, 200);
  assert.equal(okZip.headers.get("content-type"), "application/zip");
  assert.deepEqual(new Uint8Array(await okZip.arrayBuffer()), zipMock);

  const u = new URL(winUrl);
  const badSigUrl = new URL(winUrl);
  badSigUrl.searchParams.set("sig", "0".repeat(64));
  assert.equal((await handleRequest(new Request(badSigUrl.toString()), env)).status, 403);

  const expiredUrl = `https://worker.local/v1/downloads/windows_x64?key=${encodeURIComponent(key)}&exp=1000&sig=${u.searchParams.get("sig")}`;
  assert.equal((await handleRequest(new Request(expiredUrl), env)).status, 403);

  const unknownPlat = winUrl.replace("/windows_x64?", "/freebsd_x64?");
  assert.equal((await handleRequest(new Request(unknownPlat), env)).status, 404);

  // Refund revokes even unexpired signed URL
  const refBody = JSON.stringify({ event_type: "transaction.refunded", data: { id: "txn_dl_1", subscription_id: "sub_dl_1" } });
  await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": signPaddle(refBody, env.PADDLE_WEBHOOK_SECRET) },
      body: refBody,
    }),
    env
  );
  assert.equal((await handleRequest(new Request(winUrl), env)).status, 403);
});

test("6. Without PRO_BUNDLES R2 binding, downloads_ready is false and direct download returns 503", async () => {
  const env = {
    LICENSES_KV: makeMockKv(),
    PADDLE_WEBHOOK_SECRET: "no_r2_sec",
    LICENSE_SIGNING_SECRET: "no_r2_sign",
  };
  const body = JSON.stringify({
    event_type: "transaction.completed",
    data: { id: "txn_nor2", subscription_id: "sub_nor2", custom_data: { product_code: "meshforge" } },
  });
  const wh = await (
    await handleRequest(
      new Request("https://worker.local/webhooks/paddle", {
        method: "POST",
        headers: { "paddle-signature": signPaddle(body, env.PADDLE_WEBHOOK_SECRET) },
        body,
      }),
      env
    )
  ).json();

  const dl = await (await handleRequest(new Request(`https://worker.local/v1/license/downloads?key=${encodeURIComponent(wh.license_key)}`), env)).json();
  assert.equal(dl.downloads_ready, false);

  const exp = Math.floor(Date.now() / 1000) + 600;
  const sig = crypto.createHmac("sha256", env.LICENSE_SIGNING_SECRET).update(`windows_x64:${wh.license_key}:${exp}`).digest("hex");
  const dlResp = await handleRequest(
    new Request(`https://worker.local/v1/downloads/windows_x64?key=${encodeURIComponent(wh.license_key)}&exp=${exp}&sig=${sig}`),
    env
  );
  assert.equal(dlResp.status, 503);
});

test("7. Mock Resend fulfillment email sends once, ignores webhook retries, fails soft on 500, and hides email", async () => {
  const sentCalls = [];
  const env = {
    LICENSES_KV: makeMockKv(),
    PADDLE_WEBHOOK_SECRET: "mail_wh",
    LICENSE_SIGNING_SECRET: "mail_sign",
    RESEND_API_KEY: "re_test_mock_key",
    EMAIL_FROM: "MeshForge Studio <noreply@example.com>",
  };
  const okFetch = async (url, init) => {
    sentCalls.push({ url, body: JSON.parse(init.body) });
    return new Response(JSON.stringify({ id: "email_1" }), { status: 200 });
  };

  const payload = JSON.stringify({
    event_type: "transaction.completed",
    data: {
      id: "txn_mail_1",
      subscription_id: "sub_mail_1",
      customer: { email: "buyer@studio.example" },
      custom_data: { product_code: "meshforge" },
    },
  });

  const r1 = await (
    await handleRequest(
      new Request("https://worker.local/webhooks/paddle", {
        method: "POST",
        headers: { "paddle-signature": signPaddle(payload, env.PADDLE_WEBHOOK_SECRET) },
        body: payload,
      }),
      env,
      { fetchImpl: okFetch }
    )
  ).json();
  assert.equal(r1.email_delivery, "sent");
  assert.equal(sentCalls.length, 1);
  assert.ok(sentCalls[0].body.text.includes(r1.license_key));
  assert.equal("customer_email" in r1, false);

  // Webhook retry does not resend
  const r2 = await (
    await handleRequest(
      new Request("https://worker.local/webhooks/paddle", {
        method: "POST",
        headers: { "paddle-signature": signPaddle(payload, env.PADDLE_WEBHOOK_SECRET) },
        body: payload,
      }),
      env,
      { fetchImpl: okFetch }
    )
  ).json();
  assert.equal(r2.email_delivery, "already_sent");
  assert.equal(sentCalls.length, 1);

  // Lookup & verify never expose customer_email
  const look = await (await handleRequest(new Request("https://worker.local/v1/license/lookup?tx=txn_mail_1"), env)).json();
  assert.equal("customer_email" in look, false);
  const ver = await (await handleRequest(new Request(`https://worker.local/v1/license/verify?key=${encodeURIComponent(r1.license_key)}`), env)).json();
  assert.equal("customer_email" in ver, false);

  // Resend failure stays HTTP 200 and flags failed
  const payloadFail = JSON.stringify({
    event_type: "transaction.completed",
    data: {
      id: "txn_mail_2",
      subscription_id: "sub_mail_2",
      customer: { email: "buyer2@studio.example" },
      custom_data: { product_code: "meshforge" },
    },
  });
  const failRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": signPaddle(payloadFail, env.PADDLE_WEBHOOK_SECRET) },
      body: payloadFail,
    }),
    env,
    { fetchImpl: async () => new Response("upstream error", { status: 500 }) }
  );
  assert.equal(failRes.status, 200);
  assert.equal((await failRes.json()).email_delivery, "failed");
});

test("8. /v1/events/recent and /v1/events/summary fail closed (503 unset, 401 bad token) and block PII", async () => {
  const noAuthEnv = {
    LICENSES_KV: makeMockKv(),
    PADDLE_WEBHOOK_SECRET: "ev_wh",
    LICENSE_SIGNING_SECRET: "ev_sign",
  };
  const r503 = await handleRequest(new Request("https://worker.local/v1/events/recent"), noAuthEnv);
  assert.equal(r503.status, 503);
  const s503 = await handleRequest(new Request("https://worker.local/v1/events/summary"), noAuthEnv);
  assert.equal(s503.status, 503);

  const env = { ...noAuthEnv, ADMIN_API_TOKEN: "adm_secret_token_99" };
  const r401 = await handleRequest(
    new Request("https://worker.local/v1/events/recent", { headers: { "x-admin-token": "wrong_token" } }),
    env
  );
  assert.equal(r401.status, 401);

  const payBody = JSON.stringify({
    event_type: "transaction.completed",
    data: {
      id: "txn_ev_private_1234",
      subscription_id: "sub_ev_private_1234",
      customer: { email: "vip@hiddenbuyer.example" },
      custom_data: { product_code: "meshforge" },
    },
  });
  const whRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": signPaddle(payBody, env.PADDLE_WEBHOOK_SECRET) },
      body: payBody,
    }),
    env
  );
  assert.equal(whRes.status, 200);
  const { license_key } = await whRes.json();

  const okEvents = await handleRequest(
    new Request("https://worker.local/v1/events/recent?limit=10", {
      headers: { "x-admin-token": env.ADMIN_API_TOKEN },
    }),
    env
  );
  assert.equal(okEvents.status, 200);
  assert.equal(okEvents.headers.get("cache-control"), "private, no-store");
  const evText = await okEvents.text();
  assert.equal(evText.includes("vip@hiddenbuyer.example"), false);
  assert.equal(evText.includes(license_key), false);
  const evJson = JSON.parse(evText);
  assert.equal(evJson.events.length, 1);
  assert.equal(evJson.events[0].product_code, "meshforge");
  assert.equal(evJson.summary.paid_count, 1);
});

test("9. metrics:summary increments paid/refund/cancel idempotently and caps events:recent at 50", async () => {
  const kv = makeMockKv();
  const env = {
    LICENSES_KV: kv,
    PADDLE_WEBHOOK_SECRET: "idem_wh",
    LICENSE_SIGNING_SECRET: "idem_sign",
    ADMIN_API_TOKEN: "idem_admin",
    MESHFORGE_INDIE_PRICE_ID: "pri_indie_29",
  };
  const postWebhook = async (obj) => {
    const body = JSON.stringify(obj);
    return handleRequest(
      new Request("https://worker.local/webhooks/paddle", {
        method: "POST",
        headers: { "paddle-signature": signPaddle(body, env.PADDLE_WEBHOOK_SECRET) },
        body,
      }),
      env
    );
  };

  // Initial Team paid event + exact retry -> paid_count stays 1
  const teamPay = {
    event_type: "transaction.completed",
    data: { id: "txn_idem_1", subscription_id: "sub_idem_1", custom_data: { product_code: "meshforge" } },
  };
  assert.equal((await postWebhook(teamPay)).status, 200);
  assert.equal((await postWebhook(teamPay)).status, 200);

  // Indie paid event + exact retry -> paid_count becomes 2
  const indiePay = {
    event_type: "transaction.completed",
    data: { id: "txn_idem_2", items: [{ price: { id: "pri_indie_29" } }] },
  };
  assert.equal((await postWebhook(indiePay)).status, 200);
  assert.equal((await postWebhook(indiePay)).status, 200);

  // Refund team + retry -> refund_count stays 1
  const refundPay = { event_type: "transaction.refunded", data: { id: "txn_idem_1", subscription_id: "sub_idem_1" } };
  assert.equal((await postWebhook(refundPay)).status, 200);
  assert.equal((await postWebhook(refundPay)).status, 200);

  // Cancel sub_idem_3 twice -> cancel_count stays 1
  const cancelPay = {
    event_type: "subscription.canceled",
    data: { subscription_id: "sub_idem_3", custom_data: { product_code: "meshforge" } },
  };
  assert.equal((await postWebhook(cancelPay)).status, 200);
  assert.equal((await postWebhook(cancelPay)).status, 200);

  const sumRes = await handleRequest(
    new Request("https://worker.local/v1/events/summary", { headers: { "x-admin-token": env.ADMIN_API_TOKEN } }),
    env
  );
  assert.equal(sumRes.status, 200);
  const sumJson = await sumRes.json();
  assert.equal(sumJson.summary.paid_count, 2);
  assert.equal(sumJson.summary.refund_count, 1);
  assert.equal(sumJson.summary.cancel_count, 1);
  assert.equal(sumJson.summary.by_product.meshforge, 1);
  assert.equal(sumJson.summary.by_product.meshforge_indie, 1);

  // Ring buffer cap at 50 even after 55 total events
  for (let i = 0; i < 52; i++) {
    await postWebhook({
      event_type: "transaction.completed",
      data: { id: `txn_cap_${i}`, subscription_id: `sub_cap_${i}`, custom_data: { product_code: "meshforge" } },
    });
  }
  const evCap = await (
    await handleRequest(
      new Request("https://worker.local/v1/events/recent?limit=50", { headers: { "x-admin-token": env.ADMIN_API_TOKEN } }),
      env
    )
  ).json();
  assert.equal(evCap.events.length, 50);
  assert.equal(evCap.events[0].entity_ref, "...n_cap_51");
});

test("10. Owner alert fires once per paid/refund/cancel transition, skips retries, and enforces HTTPS", async () => {
  const alertCalls = [];
  const fetchImpl = async (url, init) => {
    alertCalls.push({ url, body: JSON.parse(init.body) });
    return new Response("ok", { status: 200 });
  };
  const env = {
    LICENSES_KV: makeMockKv(),
    PADDLE_WEBHOOK_SECRET: "al_wh",
    LICENSE_SIGNING_SECRET: "al_sign",
    OWNER_ALERT_WEBHOOK_URL: "https://alerts.example.invalid/hook",
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "MeshForge <noreply@example.com>",
    OWNER_ALERT_EMAIL: "owner@example.com",
  };
  const send = async (obj, targetEnv = env, impl = fetchImpl) => {
    const body = JSON.stringify(obj);
    return handleRequest(
      new Request("https://worker.local/webhooks/paddle", {
        method: "POST",
        headers: { "paddle-signature": signPaddle(body, targetEnv.PADDLE_WEBHOOK_SECRET) },
        body,
      }),
      targetEnv,
      { fetchImpl: impl }
    );
  };

  // First paid transaction -> triggers 1 webhook + 1 Resend owner alert (no customer email in this payload)
  const paidObj = {
    event_type: "transaction.completed",
    data: { id: "txn_al_1", subscription_id: "sub_al_1", custom_data: { product_code: "meshforge" } },
  };
  assert.equal((await send(paidObj)).status, 200);
  assert.equal(alertCalls.length, 2);
  // Retry does not re-alert
  assert.equal((await send(paidObj)).status, 200);
  assert.equal(alertCalls.length, 2);

  // Refund -> triggers refund alert once
  const refObj = { event_type: "transaction.refunded", data: { id: "txn_al_1", subscription_id: "sub_al_1" } };
  assert.equal((await send(refObj)).status, 200);
  assert.equal(alertCalls.length, 4);
  assert.equal((await send(refObj)).status, 200);
  assert.equal(alertCalls.length, 4);

  // Insecure http:// webhook URL is ignored, failure stays HTTP 200
  const httpCalls = [];
  const insecureEnv = {
    LICENSES_KV: makeMockKv(),
    PADDLE_WEBHOOK_SECRET: "al_wh",
    LICENSE_SIGNING_SECRET: "al_sign",
    OWNER_ALERT_WEBHOOK_URL: "http://insecure.example.invalid/hook",
  };
  const resHttp = await send(
    { event_type: "transaction.completed", data: { id: "txn_al_2", custom_data: { product_code: "meshforge" } } },
    insecureEnv,
    async (u) => {
      httpCalls.push(u);
      throw new Error("should_not_call_http");
    }
  );
  assert.equal(resHttp.status, 200);
  assert.equal(httpCalls.length, 0);
});
