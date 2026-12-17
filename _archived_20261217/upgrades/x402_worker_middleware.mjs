import crypto from "node:crypto";

const rateBuckets = new Map();

export function checkSlidingRateLimit(clientKey, limit = 30, windowMs = 60_000, nowMs = Date.now()) {
  const arr = (rateBuckets.get(clientKey) || []).filter((ts) => nowMs - ts < windowMs);
  if (arr.length >= limit) {
    rateBuckets.set(clientKey, arr);
    return { allowed: false, remaining: 0 };
  }
  arr.push(nowMs);
  rateBuckets.set(clientKey, arr);
  return { allowed: true, remaining: limit - arr.length };
}

export function verifyX402PaymentHeader(headerValue, { minAmount = 5000n, network = "base" } = {}) {
  if (!headerValue || typeof headerValue !== "string") {
    return { ok: false, status: 402, reason: "MISSING_X_PAYMENT" };
  }
  let parsed;
  try {
    const raw = Buffer.from(headerValue, "base64").toString("utf-8");
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, status: 402, reason: "INVALID_X402_BASE64_JSON" };
  }
  if (parsed.x402Version !== 2) {
    return { ok: false, status: 402, reason: "UNSUPPORTED_X402_VERSION" };
  }
  if (parsed.network !== network || parsed.scheme !== "exact") {
    return { ok: false, status: 402, reason: "NETWORK_OR_SCHEME_MISMATCH" };
  }
  let amount;
  try {
    amount = BigInt(parsed.amount ?? "0");
  } catch {
    return { ok: false, status: 402, reason: "INVALID_AMOUNT" };
  }
  if (amount < minAmount) {
    return { ok: false, status: 402, reason: "INSUFFICIENT_PAYMENT_AMOUNT" };
  }
  return { ok: true, status: 200, payer: parsed.payer || "anonymous", amount: amount.toString() };
}

export function verifyBearerConstantTime(authHeader, expectedToken) {
  if (!authHeader || !expectedToken || !authHeader.startsWith("Bearer ")) return false;
  const token = authHeader.slice(7);
  const a = Buffer.from(token);
  const b = Buffer.from(expectedToken);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
