# FormKhojo Deployment Guide

## 1. Hosting Architecture Options

FormKhojo uses Next.js App Router with API routes (`/api/*`) and dynamic SEO (`sitemap.ts`, `robots.ts`).

### Option A: Cloudflare Workers via OpenNext (Recommended for Dynamic SSR + APIs)
1. Install OpenNext Cloudflare adapter when ready to deploy:
   ```bash
   npm install @opennextjs/cloudflare
   ```
2. Configure `wrangler.toml` with your Cloudflare Account, D1 database ID (if using D1), and R2 bucket (`formkhojo-snapshots`).
3. Set secrets in Cloudflare:
   ```bash
   wrangler secret put AUTH_SECRET
   wrangler secret put MONGODB_URI
   wrangler secret put GEMINI_API_KEY
   wrangler secret put AUTOMATION_CRON_SECRET
   wrangler secret put TELEGRAM_BOT_TOKEN
   wrangler secret put TELEGRAM_ADMIN_CHAT_ID
   ```
4. Build and deploy via OpenNext & Wrangler after authorizing deployment.

### Option B: Static Frontend on Cloudflare Pages + Worker APIs
- If deploying purely static marketing/tool pages to Cloudflare Pages, move `/api/*` handlers to a standalone Cloudflare Worker and point `fetch('/api/...')` via route rules.

---

## 2. Database Setup

### MongoDB Atlas Free Tier (M0)
1. Create a free M0 cluster on MongoDB Atlas (Mumbai `ap-south-1` region recommended for Indian latency).
2. Create database user with least-privilege read/write access on `formkhojo`.
3. Set `DB_ADAPTER=mongodb` and `MONGODB_URI` in environment variables.
4. Indexes in `src/lib/db/mongodb.ts` are automatically ensured on first connection.

### Cloudflare D1 (Alternative SQLite at Edge)
1. Create database:
   ```bash
   wrangler d1 create formkhojo-db
   ```
2. Initialize schema:
   ```bash
   npm run db:d1:init
   ```

---

## 3. Cloudflare R2 (Private Snapshots)
1. Create bucket `formkhojo-snapshots` in Cloudflare R2.
2. Add an R2 Lifecycle Rule to auto-delete objects under `snapshots/` after `30` days (`SNAPSHOT_RETENTION_DAYS=30`) to stay within the 10 GB free storage allowance.

---

## 4. GitHub Actions Automation Secrets
In GitHub Repository Settings → Secrets and variables → Actions, configure:
- `DB_ADAPTER`
- `MONGODB_URI`
- `GEMINI_API_KEY`
- `GREENHOUSE_BOARD_TOKENS`
- `DATA_GOV_IN_API_KEY`
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_ADMIN_CHAT_ID`

*(Note: Never deploy publicly or enable live scraping sources until source permissions and `robots.txt` compliance are verified.)*
