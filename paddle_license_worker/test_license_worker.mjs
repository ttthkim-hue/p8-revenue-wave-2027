import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { handleRequest } from "./worker.mjs";

function signPaddle(rawBody, secret, ts = Math.floor(Date.now() / 1000)) {
  const sig = crypto.createHmac("sha256", secret).update(`${ts}:${rawBody}`).digest("hex");
  return `ts=${ts};h1=${sig}`;
}

test("Paddle webhook provisions key and cancellation revokes it", async () => {
  const env = { PADDLE_WEBHOOK_SECRET: "pdl_live_test_secret_123", LICENSE_SIGNING_SECRET: "lic_sign_123" };
  const payload = JSON.stringify({
    event_type: "transaction.completed",
    data: {
      id: "txn_01",
      subscription_id: "sub_999",
      items: [{ price: { product_id: "pro_01m9ytzmwd2amqwp5z2742cm8r" } }],
    },
  });

  const req = new Request("https://worker.local/webhooks/paddle", {
    method: "POST",
    headers: { "content-type": "application/json", "paddle-signature": signPaddle(payload, env.PADDLE_WEBHOOK_SECRET) },
    body: payload,
  });
  const res = await handleRequest(req, env);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.product_code, "zugferd");
  assert.match(data.license_key, /^ZF-PRO-[A-F0-9]{6}-[A-F0-9]{6}-[A-F0-9]{6}$/);

  const verifyReq = new Request("https://worker.local/v1/license/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ license_key: data.license_key, product_code: "zugferd" }),
  });
  const verifyRes = await handleRequest(verifyReq, env);
  assert.equal(verifyRes.status, 200);
  const vJson = await verifyRes.json();
  assert.equal(vJson.valid, true);
  assert.equal(vJson.status, "active");

  const wrongProdRes = await handleRequest(
    new Request("https://worker.local/v1/license/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ license_key: data.license_key, product_code: "pdfua" }),
    }),
    env
  );
  assert.equal(wrongProdRes.status, 403);

  const cancelPayload = JSON.stringify({
    event_type: "subscription.canceled",
    data: {
      subscription_id: "sub_999",
      items: [{ price: { product_id: "pro_01m9ytzmwd2amqwp5z2742cm8r" } }],
    },
  });
  const cancelRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "content-type": "application/json", "paddle-signature": signPaddle(cancelPayload, env.PADDLE_WEBHOOK_SECRET) },
      body: cancelPayload,
    }),
    env
  );
  assert.equal(cancelRes.status, 200);

  const afterCancel = await handleRequest(
    new Request(`https://worker.local/v1/license/verify?key=${encodeURIComponent(data.license_key)}`),
    env
  );
  assert.equal(afterCancel.status, 403);
  const afterJson = await afterCancel.json();
  assert.equal(afterJson.valid, false);
  assert.equal(afterJson.status, "canceled");
});

test("Rejects invalid signature and supports multi-h1 rotation", async () => {
  const env = { PADDLE_WEBHOOK_SECRET: "rot_secret" };
  const body = JSON.stringify({ event_type: "subscription.activated", data: { subscription_id: "sub_rot" } });
  const badRes = await handleRequest(
    new Request("https://worker.local/webhooks/paddle", {
      method: "POST",
      headers: { "paddle-signature": "ts=1700000000;h1=deadbeef" },
      body,
    }),
    env
  );
  assert.equal(badRes.status, 401);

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
