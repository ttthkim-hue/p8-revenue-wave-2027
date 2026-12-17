import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { verifyC2paManifest, x402Gate } from "./worker.mjs";

test("verifies valid C2PA manifest and rejects tampered asset", () => {
  const secret = "c2pa_demo_secret";
  const assetHex = Buffer.from("ai-generated-image-bytes").toString("hex");
  const hash = crypto.createHash("sha256").update(Buffer.from(assetHex, "hex")).digest("hex");
  const sig = crypto.createHmac("sha256", secret).update(hash).digest("hex");

  const ok = verifyC2paManifest({
    assetBytesHex: assetHex,
    manifest: { assetSha256: hash, signature: sig, aiGeneratedDisclosure: true },
    secretKey: secret,
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.euAiActArt50Compliant, true);

  const tampered = verifyC2paManifest({
    assetBytesHex: Buffer.from("reencoded-stripped-bytes").toString("hex"),
    manifest: { assetSha256: hash, signature: sig, aiGeneratedDisclosure: true },
    secretKey: secret,
  });
  assert.equal(tampered.valid, false);
  assert.equal(tampered.reason, "ASSET_HASH_MISMATCH_OR_STRIPPED");
});

test("x402Gate returns HTTP 402 when X-PAYMENT header is missing", async () => {
  const res = x402Gate(new Request("https://api.example.com/verify", { method: "POST" }));
  assert.equal(res.status, 402);
  const body = await res.json();
  assert.equal(body.x402Version, 2);
});
