# FormKhojo — Final Production Deployment Checklist

Follow these steps to launch `form-khojo.vercel.app` (and later `formkhojo.in`) with persistent MongoDB storage and automatic live state/central job syncing & expiry cleanup.

---

## 1. Push Latest Code to GitHub
```powershell
cd "e:\Form Khojo"
git add .
git commit -m "feat: category-aware CTAs, 10-language UI, state RSS auto-sync, and final polish"
git push
```

---

## 2. Configure Vercel Environment Variables
In **Vercel Dashboard → Project `form-khojo` → Settings → Environment Variables**, add:

| Variable | Recommended Value |
|---|---|
| `NEXT_PUBLIC_DATA_MODE` | `production` |
| `DB_ADAPTER` | `mongodb` |
| `MONGODB_URI` | Your MongoDB Atlas Free Tier (M0) connection string |
| `MONGODB_DB_NAME` | `formkhojo` |
| `AUTH_SECRET` | 32+ character random hex secret |
| `ADMIN_EMAIL` | Your admin email |
| `ADMIN_BOOTSTRAP_PASSWORD` | Strong password for `/admin` access |
| `CRON_SECRET` | Random secret for Vercel daily cron `/api/automation/cron` |
| `ARCHIVE_AFTER_DAYS` | `30` (auto-archives expired vacancies after 30 days) |

### Optional Live Feed Variables (To Auto-Add New Openings Daily)
- `RSS_FEED_URLS` — Comma-separated official HTTPS RSS/Atom feed URLs
- `STATE_RSS_FEEDS_JSON` — JSON map of State → RSS URL, e.g.:
  `{"Chhattisgarh":"https://example.gov.in/cg-rss.xml","Uttar Pradesh":"https://example.gov.in/up-rss.xml"}`
- `GREENHOUSE_BOARD_TOKENS` — Comma-separated employer Greenhouse board tokens
- `LEVER_COMPANY_SLUGS` — Comma-separated employer Lever slugs
- `DATA_GOV_IN_API_KEY` & `DATA_GOV_IN_RESOURCE_IDS` — Open Government Data India keys
- `GEMINI_API_KEY` — Optional Gemini API key for natural-language eligibility & new-feed extraction
- `TELEGRAM_BOT_TOKEN` & `TELEGRAM_ADMIN_CHAT_ID` — Alerts after 3 consecutive source failures

---

## 3. Automatic Add, Update & Expiry Cleanup
- **Daily Vercel Cron (`vercel.json`):** Runs `/api/automation/cron?task=daily` every day at `03:00 UTC` (`08:30 IST`).
- **Frequent GitHub Actions (`.github/workflows/`):**
  - `automation-frequent.yml` (every 3h)
  - `automation-private-schemes.yml` (every 6h)
  - `automation-deadlines.yml` (every 15m — closes expired deadlines in `Asia/Kolkata` and archives stale entries automatically)

---

## 4. Google AdSense Setup (When Ready in Future)
1. FormKhojo already includes:
   - Automatic AdSense script injection ([AdSenseScript.tsx](src/components/monetization/AdSenseScript.tsx)) and `<meta name="google-adsense-account">` ownership verification tag in [layout.tsx](src/app/layout.tsx).
   - Dynamic `/ads.txt` route ([ads.txt/route.ts](src/app/ads.txt/route.ts)).
   - CLS-safe responsive [AdSlot.tsx](src/components/monetization/AdSlot.tsx) placements positioned strictly away from Apply / Download buttons.
2. When applying for AdSense, add `NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX` in **Vercel → Settings → Environment Variables** and redeploy. *(Approval depends on Google AdSense review policies.)*

---

## 5. Verify After Redeploy
1. Open `/admit-cards` → click an admit card → confirm button reads **"Download Admit Card"** (not "Apply Now").
2. Open `/results` → click a result → confirm button reads **"Check Result / Merit List"**.
3. Open `/state/chhattisgarh` → confirm all 33 districts & official CG Vyapam link appear.
4. Open `/tools/jpg-to-pdf`, `/tools/photo-resizer`, `/tools/resume-builder` → test exact KB & A4 PDF downloads.
5. Open `/admin` → sign in with your configured admin credentials → monitor Source Health, Automation Logs & Pending Review queue.
