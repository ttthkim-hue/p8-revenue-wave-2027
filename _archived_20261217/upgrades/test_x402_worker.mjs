import test from "node:test";
import assert from "node:assert/strict";
import { checkSlidingRateLimit, verifyX402PaymentHeader, verifyBearerConstantTime } from "./x402_worker_middleware.mjs";

test("x402 v2 payment header validation", () => {
  const missing = verifyX402PaymentHeader(null);
  assert.equal(missing.ok, false);
  assert.equal(missing.status, 402);

  const validPayload = Buffer.from(
    JSON.stringify({ x402Version: 2, network: "base", scheme: "exact", amount: "5000", payer: "0xabc" })
  ).toString("base64");
  const okRes = verifyX402PaymentHeader(validPayload);
  assert.equal(okRes.ok, true);
  assert.equal(okRes.status, 200);

  const lowPayload = Buffer.from(
    JSON.stringify({ x402Version: 2, network: "base", scheme: "exact", amount: "100" })
  ).toString("base64");
  const lowRes = verifyX402PaymentHeader(lowPayload, { minAmount: 5000n });
  assert.equal(lowRes.ok, false);
  assert.equal(lowRes.reason, "INSUFFICIENT_PAYMENT_AMOUNT");
});

test("sliding rate limit & constant-time bearer", () => {
  assert.equal(checkSlidingRateLimit("ip-1", 2, 60_000, 1000).allowed, true);
  assert.equal(checkSlidingRateLimit("ip-1", 2, 60_000, 2000).allowed, true);
  assert.equal(checkSlidingRateLimit("ip-1", 2, 60_000, 3000).allowed, false);
  assert.equal(verifyBearerConstantTime("Bearer tok_123", "tok_123"), true);
  assert.equal(verifyBearerConstantTime("Bearer wrong", "tok_123"), false);
});
