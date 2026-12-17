# Auto-Delivery, Real-Time Alerts & 2-Tier Pricing Runbook (Worker v2.1.0)

This runbook connects `paddle_license_worker/worker.mjs` v2.1.0 to Cloudflare R2 (instant signed downloads), Resend (transactional license & owner alerts), fail-closed admin telemetry (`/v1/events/recent` & `/v1/events/summary`), and Paddle's 1-time `$29` Indie price ID without interrupting the live `$49/mo` Pro Team checkout.

## 1. Create Private Cloudflare R2 Bucket & Upload Pro ZIPs (`$0` Free Tier = 10 GB)
1. In Cloudflare Dashboard -> **R2 Object Storage** -> create private bucket `meshforge-pro-bundles` (leave public access **OFF**).
2. Upload strictly these 3 verified Pro archives from your private Pro release archive folder with exact object keys:
   - `meshforge_rs_v110_pro_windows_x64.zip`
   - `meshforge_rs_v110_pro_macos_arm64.zip`
   - `meshforge_rs_v110_pro_linux_x64.zip`
3. Uncomment the `[[r2_buckets]]` block (`binding = "PRO_BUNDLES"`, `bucket_name = "meshforge-pro-bundles"`) in `paddle_license_worker/wrangler.toml`.

## 2. Configure Worker Secrets & Deploy Worker v2.1.0
1. In `paddle_license_worker/`:
   - `npx wrangler login` (uses owner's Cloudflare OAuth in Chrome)
   - Set dedicated HMAC key: `npx wrangler secret put LICENSE_SIGNING_SECRET`
   - Enable fail-closed admin event telemetry: `npx wrangler secret put ADMIN_API_TOKEN`
   - Optional owner instant alerts (`https://` only, zero PII):
     - `npx wrangler secret put OWNER_ALERT_WEBHOOK_URL`
     - `npx wrangler secret put OWNER_ALERT_EMAIL` (triggers Resend email when Resend is configured)
   - Optional instant email fulfillment (Resend free tier):
     - `npx wrangler secret put RESEND_API_KEY`
     - `npx wrangler secret put EMAIL_FROM` (verified domain sender or Resend sender)
   - Deploy: `npx wrangler deploy`
2. Verify live `/health` shows `"version": "2.1.0"`, `"admin_events_configured": true`, and `"r2_bound": true`.
   - Store `ADMIN_API_TOKEN` in Windows User env (`[Environment]::SetEnvironmentVariable("P8_WORKER_ADMIN_TOKEN", "<token>", "User")`) or run `revenue_event_watcher.py` with `P8_WORKER_ADMIN_TOKEN` set so live KV paid/refund counts flow straight into the daily event loop without exposing anything publicly.

## 3. Enable 1-Time `$29` Indie Tier (Optional Before/After Superhive)
1. In **Paddle Dashboard -> Catalog**:
   - Create a one-time Product **MeshForge-RS Pro Indie** (`$29.00` non-recurring).
   - Copy its live Product ID (`pro_...`) and Price ID (`pri_...`).
2. Add them to Cloudflare Worker (`MESHFORGE_INDIE_PRICE_ID`, `MESHFORGE_INDIE_PRODUCT_ID`) and redeploy the Worker.
3. In `meshforge-wasm-pseo/site/p8-checkout.js`, set `meshforge_indie: "pri_..."` inside `PRICES` and push to `main` (auto-deploys Cloudflare Pages).
4. In Paddle **Notifications**, subscribe the webhook URL to:
   - `transaction.completed`, `transaction.refunded`, `adjustment.updated`, `subscription.activated`, `subscription.created`, `subscription.resumed`, `subscription.canceled`, `subscription.paused`, `subscription.past_due`.
