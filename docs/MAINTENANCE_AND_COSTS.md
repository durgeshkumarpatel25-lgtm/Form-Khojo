# FormKhojo Maintenance & Cost Optimization Guide

## 1. Estimated Monthly Operating Budget (Target: INR 0 – 500/month)

*Excluding `.in` domain registration/renewal (~INR 600–900/year).*

| Service | Tier / Usage Pattern | Estimated Monthly Cost (INR) | Billing Activation Needed? |
|---|---|---|---|
| **Cloudflare Pages / Workers** | Free tier (100,000 req/day Workers, unlimited Pages static bandwidth) | ₹0 (Paid Workers plan ~₹420/$5 only if exceeding daily quota) | No for free tier; card required only if upgrading |
| **MongoDB Atlas** | M0 Free Tier (512 MB storage) or Cloudflare D1 Free (5 GB) | ₹0 | No for M0/D1 free tier |
| **Cloudflare R2** | 10 GB storage/mo + zero egress fees + 30-day snapshot retention | ₹0 | **Yes** — Cloudflare R2 requires a payment method on file even for free-tier usage |
| **GitHub Actions** | Public repo unlimited / Private repo 2,000 free mins/mo | ₹0 (reduce cron frequencies if private repo approaches limit) | Only if private repo exceeds 2,000 mins/mo |
| **Gemini API** | Configurable `gemini-2.0-flash`, called **only** on new/changed content + capped by `AI_DAILY_TOKEN_LIMIT` | ₹0 – ₹250 (Free tier rate-limited; low paid usage with token caps) | Optional; free tier exists with strict RPM/TPM limits, billing needed for higher quotas |
| **Telegram Bot Alerts & Web Push** | Standard Bot API + Browser VAPID | ₹0 | No |
| **Total Expected (Early Stage)** | — | **₹0 – ₹500 / month** | R2 & high-quota Gemini require billing activation |

> **Important:** Free-tier limits and availability can change at any time by cloud providers. Monitor usage in Cloudflare, MongoDB Atlas, and Google AI Studio dashboards weekly and configure billing/spending alerts before enabling high-frequency paid tiers.

---

## 2. Built-in Cost Controls

1. **Conditional HTTP Requests (`ETag`, `If-Modified-Since`):** Unchanged pages return `304 Not Modified` with zero parsing or AI cost.
2. **SHA-256 Content Hashing:** Identical payloads are skipped before extraction or database writes.
3. **Daily AI Token Budget (`AI_DAILY_TOKEN_LIMIT`):** Blocks excess AI calls automatically when daily budget is reached; eligibility parser falls back to deterministic rules.
4. **Configurable Cron Schedules:** Adjust `.github/workflows/automation-*.yml` cron expressions if GitHub Actions minutes or source quotas tighten.
5. **Snapshot Retention (`SNAPSHOT_RETENTION_DAYS=30`):** Prevents unbounded R2 storage growth.
6. **Zero-Server Document Tools:** All 12 image/PDF/calculator tools run in the citizen's browser, costing ₹0 in server CPU/storage.

---

## 3. Routine Maintenance & Recovery

- **3-Failure Telegram Alert:** If any source fails 3 consecutive runs, check `/admin` → Automation Logs.
- **Layout Changes:** Inspect the logged `parserSuggestion` and stored R2 snapshot, update the adapter, run `npm run verify`, and approve before deploying.
- **Database Backups:** Enable MongoDB Atlas automated snapshots or export D1 backups weekly (`wrangler d1 export formkhojo-db --output=backup.sql`).
- **Expired Deadlines:** Do not delete closed records; `checkAndExpireDeadlinesIst()` marks them `Application Closed` while preserving permanent recruitment history and removing expired `JobPosting` JSON-LD.
