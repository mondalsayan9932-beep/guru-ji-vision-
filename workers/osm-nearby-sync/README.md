# Guru Ji Vision — Free Daily OSM Nearby Services Sync Worker

100% Free-Tier scheduled daily synchronization using **Cloudflare Workers Free + Cron Triggers** + **OpenStreetMap Overpass API** + **Existing Firebase Firestore** (zero paid plans, zero Google Places API).

## What It Does
- Runs once daily at **21:00 UTC (02:30 IST)** via Cloudflare Cron Trigger (`0 21 * * *`).
- Queries OpenStreetMap Overpass API using **strict OSM tag-only selectors** for the exact 6 Women Farmer Nearby Services categories (`Medical Store`, `Fertilizer Shop`, `Seed Shop`, `Pesticide Shop`, `Grocery Shop`, `Agricultural Equipment Shop`).
- Respects Overpass fair-use limits (`1.5s` delay between regional queries, capped elements, graceful error handling).
- Writes to Firestore `/nearbyServiceListings` with **Admin Edit Protection**:
  - Updates `sourceData`, `sourceUpdatedAt`, `lastSyncedAt`, and `sourceChanged`.
  - **NEVER overwrites `adminOverrides`**.
  - **NEVER auto-deletes** stored manual or OSM listings.
  - **NEVER automatically marks OSM listings as `ADMIN_VERIFIED`** (new discoveries start as `AUTO_DISCOVERED` + `UNPUBLISHED` until reviewed by an Admin).
- Records every run in `/nearbySyncRuns` and updates `/nearbySyncMeta/latest`.

## One-Time Free Deployment Steps (Owner Account Required)
1. Install Cloudflare Wrangler CLI locally (`npm install -g wrangler`) and sign in (`wrangler login`).
2. From `workers/osm-nearby-sync/`, configure the 4 required secrets (never commit these to Git):
   ```bash
   wrangler secret put FIREBASE_PROJECT_ID
   wrangler secret put FIREBASE_CLIENT_EMAIL
   wrangler secret put FIREBASE_PRIVATE_KEY
   wrangler secret put SYNC_ADMIN_TOKEN
   ```
3. Deploy to Cloudflare Workers Free plan:
   ```bash
   wrangler deploy
   ```
4. Verify health endpoint:
   `GET https://<your-worker>.workers.dev/health`

## Free-Tier Limits & Notes
- **Cloudflare Workers Free Plan**: 100,000 requests/day, up to 5 Cron Triggers, 10 ms CPU time per request (waiting on `fetch()` I/O does not count against CPU time).
- **OpenStreetMap Overpass API**: Free public community service; keep daily syncs spaced (`OVERPASS_DELAY_MS=1500`) and do not increase frequency beyond once daily.
- **Note**: Even before deploying this Cloudflare Worker, authorized Admins can already run **Manual Synchronization** directly inside `Admin Control Studio → Women Farmer CMS → Nearby Services`!
