const LICENSE_VERIFY_URL = "https://p8-paddle-license-worker.workers.dev/v1/license/verify";

async function verifyKeyOnline(key) {
  try {
    const res = await fetch(LICENSE_VERIFY_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ license_key: key, product_code: "tonggwapass" }),
    });
    if (!res.ok) return { checked: true, valid: false };
    const data = await res.json();
    return { checked: true, valid: Boolean(data.valid) };
  } catch {
    return { checked: false, valid: /^TP-PRO-[A-F0-9]{6}-[A-F0-9]{6}-[A-F0-9]{6}$/.test(key) };
  }
}

document.getElementById("save").addEventListener("click", async () => {
  const key = document.getElementById("key").value.trim();
  const statusEl = document.getElementById("status");
  if (!key) {
    chrome.storage.local.set({ licenseKey: "", proVerified: false });
    statusEl.textContent = "무료 모드 (TP-PRO- 키 필요)";
    return;
  }
  const result = await verifyKeyOnline(key);
  chrome.storage.local.set({ licenseKey: key, proVerified: result.valid }, () => {
    statusEl.textContent = result.valid
      ? (result.checked ? "Pro 활성화됨 (서버 인증 완료)" : "Pro 활성화됨 (오프라인 키 형식 검증)")
      : "유효하지 않거나 해지된 라이선스 키";
  });
});
