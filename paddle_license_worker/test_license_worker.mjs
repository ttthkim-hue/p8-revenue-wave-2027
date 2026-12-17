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
