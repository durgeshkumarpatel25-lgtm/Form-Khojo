# FormKhojo (`formkhojo.in`) कैसे बनाया गया — Complete Engineering & Architecture Process

यह गाइड विस्तार से बताती है कि **FormKhojo** को एक तेज़, मोबाइल-फ्रेंडली, लो-कॉस्ट (₹0–500/माह) और स्केलेबल भारतीय नागरिक सहायता प्लेटफॉर्म के रूप में Step-by-Step कैसे डिज़ाइन और डेवलप किया गया।

---

## Phase 1: Architecture & Tech Stack Selection

| Layer | Technology Used | Why Chosen |
|---|---|---|
| **Frontend & SSR** | Next.js 14 (App Router) + TypeScript | SEO-friendly server rendering + fast static generation + clean URLs (`/government-jobs`, `/tools/jpg-to-pdf`). |
| **Styling & Accessibility** | Tailwind CSS + Lucide Icons | Mobile-first responsive UI, WCAG 2.2 AA contrast (`#0F3D7A` Deep Blue & `#047857` Emerald Green on White). |
| **Validation** | Zod (`src/lib/validation/schemas.ts`) | Runtime schema safety across APIs, forms, eligibility rules, and scraped feeds. |
| **Database Layer** | Repository Pattern (`MongoDB Atlas Free M0` + `In-Memory` fallback + `Cloudflare D1` SQL schema) | Zero lock-in; works even without DB setup, and scales safely under high traffic via 60s cache + Edge CDN (`s-maxage=300`). |
| **Browser Tools** | HTML5 Canvas API + `pdf-lib` | 100% client-side processing — personal photos/PDFs never leave the user's device and server cost stays ₹0. |
| **AI & Rules** | Versioned Rule Engine + Optional Gemini API (`gemini-2.0-flash`) | Deterministic rules verify eligibility; AI only translates natural language queries or extracts new feeds (within daily token caps). |
| **Automation & Storage** | GitHub Actions + Vercel Daily Cron + Cloudflare R2 (AWS SigV4) | Independent per-source ingestion, conditional HTTP (`ETag`), SHA-256 deduplication, and 3-failure Telegram alerts. |

---

## Phase 2: Step-by-Step Build Process

### Step 1 — Project Foundation & Configuration
- `package.json`, `tsconfig.json`, `tailwind.config.ts`, `next.config.mjs`, `.eslintrc.json`, `vercel.json`, and `wrangler.toml` setup किए गए।
- Security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`) और `Asia/Kolkata` timezone utilities (`src/lib/utils/date.ts`) बनाए गए।

### Step 2 — Bilingual Architecture (English Default + Hindi & 8 Regional Languages Ready)
- `src/lib/i18n/` में `en.ts`, `hi.ts`, और `SUPPORTED_LANGUAGES` registry बनाया गया (Chhattisgarhi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Punjabi के साथ)।
- `FormKhojoProvider.tsx` में language preference, saved items, reminders, और application tracker को बिना login के `localStorage` में persist किया गया।

### Step 3 — Mobile + Desktop Responsive Navigation & Visuals
- `SiteHeader.tsx`: Mobile और Desktop दोनों पर बिना zoom-out किए हमेशा दिखने वाला full-width navigation bar बनाया गया।
- `MobileBottomNav.tsx` & `SiteFooter.tsx`: 100% full-width (`w-full`) mobile bar और 4-column footer बनाया गया।
- `public/images/` में lightweight SVG illustrations (`hero-citizen.svg`, `tools-suite.svg`, `all-india-network.svg`) जोड़े गए ताकि slow internet पर भी UI आकर्षक और तेज़ खुले।

### Step 4 — Universal Smart Search & All-India Directory
- `src/lib/search/hinglish.ts` और `engine.ts` में Hinglish synonym expansion (`sarkari naukri`, `mahila yojana`, `12vi pass`), Levenshtein typo tolerance (`scholership` → `scholarship`), autocomplete, Web Speech API voice search, और 11 citizen filters बनाए गए।
- `src/data/sample-opportunities.ts` में Chhattisgarh (`CG Vyapam`, `CGPSC`) सहित पूरे भारत (SSC, UPSC, RRB, NCS, NSP, NTA, myScheme, PM-KISAN) के आधिकारिक पोर्टल और विवरण जोड़े गए।

### Step 5 — 22 Smart Browser-Only Tools (`src/lib/tools/` & `src/components/tools/`)
1. **Exact-KB Engine (`exact-size.ts`):**
   - JPEG के लिए `padJpegToExactBytes`: Quality binary search के बाद standard JPEG `COM` (`0xFF 0xFE`) segment डालकर output फाइल को **बिलकुल उतने ही KB** का बनाता है जितना यूज़र ने टाइप किया।
   - PDF के लिए `savePdfAtTargetBytes`: `pdf-lib` के Info `Keywords` और A4 (`595.28 × 841.89 pt`) auto-orientation से clean PDF बनाता है।
2. **Image & Photo Tools:** Photo Resizer, Name & Date on Photo (`DOP`), Passport Photo Print Sheet (4×6 / A4), Photo + Signature Combiner, Signature Resizer, Image Compressor।
3. **PDF Tools:** Automatic A4 JPG-to-PDF, PDF Compressor, PDF Merger, PDF Page Splitter/Extractor।
4. **Calculators & Writers:** Exam Age Calculator (`Asia/Kolkata`), Percentage Calculator, CGPA Converter, 7th Pay Salary Estimator, Loan EMI Calculator, Negative Marking Net Score Calculator, INR Number-to-Words (Lakh/Crore), Document Checklist, Application Letter Generator, Word Counter, Bio-Data Maker, और Watermark-only 3-Template Executive **Resume Builder** (`ResumeBuilderClient.tsx`)।

### Step 6 — Rule-Based AI Eligibility Checker & Privacy Guard
- `src/lib/eligibility/pii-guard.ts`: Aadhaar 12-digit patterns, bank details, OTPs, और passwords को input में ही block करता है।
- `src/lib/eligibility/rules.ts`: Versioned rules (`2026.1.0`) जो `POTENTIALLY_ELIGIBLE`, `NOT_ELIGIBLE`, या `MORE_INFO_REQUIRED` परिणाम आधिकारिक source link के साथ देते हैं।

### Step 7 — Database Persistence, Live Automation & Security
- `src/lib/db/repository.ts`: MongoDB Atlas Free Tier (`opportunities`, `ingestion_sources`, `automation_logs`, `job_locks`, `feedback_submissions`, `audit_logs`, `ai_usage`, `push_subscriptions`) + 60-second read cache।
- `src/lib/automation/pipeline.ts`: Greenhouse, Lever, `data.gov.in`, Official RSS/Atom feeds, और Gemini extraction के साथ `Promise.allSettled` error isolation, SSRF URL validation (`ssrf.ts`), और 3 consecutive failures पर Telegram alert (`notifications.ts`)।

### Step 8 — SEO, Legal Pages & Automated Tests
- `src/app/sitemap.ts`, `src/app/robots.ts`, `src/lib/seo/jsonld.ts` (`WebSite`, `JobPosting`, `GovernmentService`, `WebApplication`, `BreadcrumbList`)।
- 7 Legal & Trust pages (`/about`, `/contact`, `/privacy-policy`, `/terms`, `/disclaimer`, `/report-incorrect`, `/grievance`)।
- 4 Vitest test suites (`tests/search.test.ts`, `tests/eligibility.test.ts`, `tests/dates-and-security.test.ts`, `tests/tools.test.ts`, `tests/exact-size-and-automation.test.ts`) + GitHub Actions CI/CD (`.github/workflows/`).

---

## PDF कैसे डाउनलोड करें?
1. **सबसे आसान तरीका:** File Explorer में `e:\Form Khojo\docs\FormKhojo-Build-Process.html` को Chrome/Edge में खोलें और **"Save as PDF"** बटन दबाएँ।
2. **Terminal से `.pdf` फाइल जनरेट करने के लिए:**
   ```powershell
   cd "e:\Form Khojo"
   npx tsx scripts/generate-process-pdf.ts
   ```
   यह `docs/FormKhojo-Build-Process.pdf` बना देगा।
