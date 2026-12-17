# Auto-Delivery & 2-Tier Pricing Deployment Runbook (Worker v2.0.0)

This runbook connects `paddle_license_worker/worker.mjs` v2.0.0 to Cloudflare R2 (instant signed downloads), Resend (optional transactional email), and Paddle's 1-time `$29` Indie price ID without interrupting the live `$49/mo` Pro Team checkout.

## 1. Create Private Cloudflare R2 Bucket & Upload Pro ZIPs (`$0` Free Tier = 10 GB)
1. In Cloudflare Dashboard -> **R2 Object Storage** -> create private bucket `meshforge-pro-bundles` (leave public access **OFF**).
2. Upload strictly these 3 verified Pro archives from `C:\P8_최종검수\MeshForge_RS_v110_Pro_Private\` with exact object keys:
   - `meshforge_rs_v110_pro_windows_x64.zip`
   - `meshforge_rs_v110_pro_macos_arm64.zip`
   - `meshforge_rs_v110_pro_linux_x64.zip`
3. Uncomment the `[[r2_buckets]]` block (`binding = "PRO_BUNDLES"`, `bucket_name = "meshforge-pro-bundles"`) in `paddle_license_worker/wrangler.toml`.

## 2. Configure Worker Secrets & Deploy Worker v2.0.0
1. In `paddle_license_worker/`:
   - `npx wrangler login` (uses owner's Cloudflare OAuth in Chrome)
   - Set dedicated HMAC key: `npx wrangler secret put LICENSE_SIGNING_SECRET`
   - Optional instant email fulfillment (Resend free tier):
     - `npx wrangler secret put RESEND_API_KEY`
     - `npx wrangler secret put EMAIL_FROM` (verified domain sender or Resend sender)
   - Deploy: `npx wrangler deploy`
2. Verify live `/health` shows `"version": "2.0.0"` and `"r2_bound": true`.
   - From that moment on, `p8-checkout.js` and `#license-verify` automatically render 1-hour HMAC-signed OS download buttons immediately after payment or key check!

## 3. Enable 1-Time `$29` Indie Tier (Optional Before/After Superhive)
1. In **Paddle Dashboard -> Catalog**:
   - Create a one-time Product **MeshForge-RS Pro Indie** (`$29.00` non-recurring).
   - Copy its live Product ID (`pro_...`) and Price ID (`pri_...`).
2. Add them to Cloudflare Worker (`MESHFORGE_INDIE_PRICE_ID`, `MESHFORGE_INDIE_PRODUCT_ID`) and redeploy the Worker.
3. In `meshforge-wasm-pseo/site/p8-checkout.js`, set `meshforge_indie: "pri_..."` inside `PRICES` and push to `main` (auto-deploys Cloudflare Pages).
4. In Paddle **Notifications**, subscribe the webhook URL to:
   - `transaction.completed`, `transaction.refunded`, `adjustment.updated`, `subscription.activated`, `subscription.created`, `subscription.resumed`, `subscription.canceled`, `subscription.paused`, `subscription.past_due`.
