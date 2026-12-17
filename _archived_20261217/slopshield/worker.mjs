function levenshtein(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

const POPULAR_PACKAGES = ["react", "express", "lodash", "axios", "fastapi", "pydantic", "requests", "serde", "tokio"];

export function evaluatePackageGuard(pkgName, registryMeta) {
  if (!registryMeta || !registryMeta.exists) {
    return { pkg: pkgName, block: true, reason: "SLOPSQUAT_404_NOT_FOUND" };
  }
  if (registryMeta.ageDays < 30 && registryMeta.weeklyDownloads < 500) {
    return { pkg: pkgName, block: true, reason: "NEW_LOW_TRUST_SQUAT_CANDIDATE" };
  }
  const typoTarget = POPULAR_PACKAGES.find((pop) => pop !== pkgName && levenshtein(pkgName, pop) === 1);
  if (typoTarget && registryMeta.weeklyDownloads < 5000) {
    return { pkg: pkgName, block: true, reason: `TYPOSQUAT_NEAR_${typoTarget}` };
  }
  return { pkg: pkgName, block: false, reason: "OK" };
}

export default {
  async fetch(request) {
    if (request.method !== "POST") return new Response("SlopShield MCP Guard Ready", { status: 200 });
    const body = await request.json();
    const results = (body.packages || []).map((p) => evaluatePackageGuard(p.name, p.meta));
    return Response.json({ blockedCount: results.filter((r) => r.block).length, results });
  },
};
