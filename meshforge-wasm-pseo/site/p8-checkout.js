// MeshForge Studio — Live Paddle.js v2 Checkout & Edge KV License Provisioning
(() => {
  const WORKER_BASE = "https://p8-paddle-license-worker.ttthkim.workers.dev";
  const PADDLE_CLIENT_TOKEN = "live_02f9850e2a1a6d72e5a201c238f";

  const PRICES = {
    meshforge: "pri_01m9zdtdrgpq7mxf19v84xa9yj",
  };

  let initialized = false;

  function ensureModal() {
    let modal = document.getElementById("p8-license-modal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "p8-license-modal";
    modal.style.cssText =
      "display:none;position:fixed;inset:0;background:rgba(2,6,23,.82);z-index:9999;align-items:center;justify-content:center;padding:16px;";
    modal.innerHTML = `
      <div style="background:#111827;border:1px solid #1f2937;border-radius:12px;max-width:540px;width:100%;padding:22px;color:#e5e7eb;font-family:system-ui,sans-serif;box-shadow:0 20px 50px rgba(0,0,0,.5)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
          <strong style="font-size:16px;color:#34d399">MeshForge Pro License Provisioning</strong>
          <button id="p8-modal-close" style="background:transparent;border:0;color:#9ca3af;font-size:20px;cursor:pointer">&times;</button>
        </div>
        <p id="p8-modal-status" style="font-size:13px;color:#9ca3af;margin:0 0 12px">Waiting for Paddle webhook confirmation...</p>
        <div style="display:flex;gap:8px;margin-bottom:12px">
          <input id="p8-modal-key" readonly style="flex:1;padding:10px;border-radius:6px;border:1px solid #334155;background:#020617;color:#38bdf8;font-family:monospace;font-size:14px" value="Provisioning..."/>
          <button id="p8-modal-copy" style="padding:10px 14px;border-radius:6px;border:0;background:#38bdf8;color:#0b1120;font-weight:700;cursor:pointer">Copy Key</button>
        </div>
        <pre id="p8-modal-verify" style="background:#020617;border:1px solid #1f2937;padding:10px;border-radius:6px;font-size:12px;color:#cbd5e1;overflow:auto;margin:0"></pre>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector("#p8-modal-close").onclick = () => (modal.style.display = "none");
    modal.querySelector("#p8-modal-copy").onclick = () => {
      const val = modal.querySelector("#p8-modal-key").value;
      if (val && navigator.clipboard) {
        navigator.clipboard.writeText(val);
        modal.querySelector("#p8-modal-copy").textContent = "Copied!";
        setTimeout(() => (modal.querySelector("#p8-modal-copy").textContent = "Copy Key"), 1800);
      }
    };
    return modal;
  }

  async function pollLicense(txId) {
    const modal = ensureModal();
    const statusEl = modal.querySelector("#p8-modal-status");
    const keyEl = modal.querySelector("#p8-modal-key");
    const verifyEl = modal.querySelector("#p8-modal-verify");
    modal.style.display = "flex";
    statusEl.textContent = `Payment received (${txId}). Provisioning your live MeshForge Pro key...`;
    keyEl.value = "Provisioning...";
    verifyEl.textContent = "";

    for (let i = 0; i < 12; i++) {
      try {
        const res = await fetch(`${WORKER_BASE}/v1/license/lookup?tx=${encodeURIComponent(txId)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.found && data.license_key) {
            keyEl.value = data.license_key;
            statusEl.textContent =
              "Active (meshforge). Save this key. Your private MeshForge-RS v1.1.0 Pro download link will be emailed to your Paddle billing address within 1 business day (or email ttthkim@gmail.com with this key/transaction ID).";
            const vRes = await fetch(
              `${WORKER_BASE}/v1/license/verify?key=${encodeURIComponent(data.license_key)}&product=${encodeURIComponent(data.product_code)}`
            );
            const vData = await vRes.json();
            verifyEl.textContent = JSON.stringify(vData, null, 2);
            return;
          }
        }
      } catch (_) {}
      await new Promise((r) => setTimeout(r, 1500));
    }
    statusEl.textContent =
      `Transaction ${txId} recorded. If webhook delivery is still in flight, email ttthkim@gmail.com with your transaction ID or verify your key below.`;
    keyEl.value = txId;
  }

  function initPaddle() {
    if (initialized || typeof window.Paddle === "undefined") return;
    window.Paddle.Initialize({
      token: PADDLE_CLIENT_TOKEN,
      eventCallback(evt) {
        if (evt && evt.name === "checkout.completed") {
          const txId = evt.data && (evt.data.transaction_id || evt.data.id);
          if (txId) pollLicense(txId);
        }
      },
    });
    initialized = true;
  }

  function openCheckout(productKeyOrPriceId, productCode) {
    if (!Object.prototype.hasOwnProperty.call(PRICES, productKeyOrPriceId)) {
      alert("This plan has been retired.");
      return;
    }
    initPaddle();
    const priceId = PRICES[productKeyOrPriceId];
    if (typeof window.Paddle === "undefined") {
      alert("Paddle Checkout is loading. Please try again in a second.");
      return;
    }
    window.Paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      customData: { product_code: productCode || productKeyOrPriceId },
      settings: { displayMode: "overlay", theme: "dark", locale: "en" },
    });
  }

  async function verifyKey(key, productCode) {
    const q = new URLSearchParams({ key: key.trim() });
    if (productCode) q.set("product", productCode);
    const res = await fetch(`${WORKER_BASE}/v1/license/verify?${q.toString()}`);
    const body = await res.json();
    return { status: res.status, body };
  }

  window.P8Checkout = {
    WORKER_BASE,
    PRICES,
    open: openCheckout,
    verify: verifyKey,
    pollLicense,
  };

  document.addEventListener("DOMContentLoaded", () => {
    initPaddle();
    document.querySelectorAll("[data-paddle-plan]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const plan = btn.getAttribute("data-paddle-plan");
        openCheckout(plan, plan);
      });
    });
  });
})();
