import crypto from "node:crypto";

export function verifyC2paManifest({ assetBytesHex, manifest, secretKey }) {
  if (!manifest || !manifest.signature || !manifest.assetSha256) {
    return { valid: false, euAiActArt50Compliant: false, reason: "MISSING_C2PA_MANIFEST" };
  }
  const actualHash = crypto.createHash("sha256").update(Buffer.from(assetBytesHex, "hex")).digest("hex");
  if (actualHash !== manifest.assetSha256) {
    return { valid: false, euAiActArt50Compliant: false, reason: "ASSET_HASH_MISMATCH_OR_STRIPPED" };
  }
  const expectedSig = crypto.createHmac("sha256", secretKey).update(manifest.assetSha256).digest("hex");
  const sigOk = crypto.timingSafeEqual(Buffer.from(expectedSig), Buffer.from(manifest.signature));
  return {
    valid: sigOk,
    euAiActArt50Compliant: sigOk && Boolean(manifest.aiGeneratedDisclosure),
    reason: sigOk ? "VERIFIED" : "INVALID_SIGNATURE",
  };
}

export function x402Gate(request) {
  const paymentHeader = request.headers.get("X-PAYMENT");
  if (!paymentHeader) {
    return new Response(
      JSON.stringify({
        x402Version: 2,
        accepts: [{ scheme: "exact", network: "base", maxAmountRequired: "5000", asset: "USDC" }],
      }),
      { status: 402, headers: { "Content-Type": "application/json" } }
    );
  }
  return null;
}
