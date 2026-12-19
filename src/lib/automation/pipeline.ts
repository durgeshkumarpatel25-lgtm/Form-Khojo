import { extractOpportunityFromTextWithAi, isGeminiConfigured } from "@/lib/ai/gemini";
import { repository } from "@/lib/db/repository";
import { validateSafeExternalUrl } from "@/lib/security/ssrf";
import type { AutomationJobLog, IngestionSource, OpportunityRecord } from "@/lib/types";
import { daysUntilDeadlineIst, getNowIstIso, isDeadlineExpiredIst } from "@/lib/utils/date";
import { opportunityRecordSchema } from "@/lib/validation/schemas";
import { sendTelegramAdminAlert } from "./notifications";
import { recordPrivateSnapshotMetadata } from "./r2-snapshot";

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function detectIndianStateFromLocation(location: string): string {
  const lower = location.toLowerCase();
  if (lower.includes("chhattisgarh") || lower.includes("raipur") || lower.includes("bilaspur")) {
    return "Chhattisgarh";
  }
  if (lower.includes("noida") || lower.includes("lucknow") || lower.includes("uttar pradesh")) {
    return "Uttar Pradesh";
  }
  if (lower.includes("delhi") || lower.includes("new delhi")) return "Delhi";
  if (lower.includes("bengaluru") || lower.includes("bangalore") || lower.includes("karnataka")) {
    return "Karnataka";
  }
  if (lower.includes("mumbai") || lower.includes("pune") || lower.includes("maharashtra")) {
    return "Maharashtra";
  }
  if (lower.includes("hyderabad") || lower.includes("telangana")) return "Telangana";
  if (lower.includes("chennai") || lower.includes("tamil nadu")) return "Tamil Nadu";
  if (lower.includes("kolkata") || lower.includes("west bengal")) return "West Bengal";
  if (lower.includes("bhopal") || lower.includes("indore") || lower.includes("madhya pradesh")) {
    return "Madhya Pradesh";
  }
  if (lower.includes("patna") || lower.includes("bihar")) return "Bihar";
  if (lower.includes("jaipur") || lower.includes("rajasthan")) return "Rajasthan";
  return "All India";
}

/** Fetch with timeout, SSRF guard, conditional headers, and exponential backoff */
async function fetchWithRetry(
  url: string,
  options: { etag?: string; lastModified?: string; maxRetries?: number } = {}
): Promise<{ status: number; body: string; etag?: string; lastModified?: string }> {
  const parsed = validateSafeExternalUrl(url);
  const maxRetries = options.maxRetries ?? 2;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10_000);
    try {
      const headers: Record<string, string> = {
        "User-Agent": "FormKhojoBot/1.0 (+https://formkhojo.in; citizen-assistance)",
        Accept: "application/json, application/rss+xml, application/xml, text/html",
      };
      if (options.etag) headers["If-None-Match"] = options.etag;
      if (options.lastModified) headers["If-Modified-Since"] = options.lastModified;

      const res = await fetch(parsed.toString(), { headers, signal: controller.signal });
      if (res.status === 304) {
        return { status: 304, body: "", etag: options.etag, lastModified: options.lastModified };
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} from ${parsed.hostname}`);
      }
      const body = await res.text();
      return {
        status: res.status,
        body,
        etag: res.headers.get("etag") ?? undefined,
        lastModified: res.headers.get("last-modified") ?? undefined,
      };
    } catch (err) {
      if (attempt === maxRetries) throw err;
      const delayMs = 500 * Math.pow(2, attempt);
      await new Promise((r) => setTimeout(r, delayMs));
    } finally {
      clearTimeout(timeout);
    }
  }
  throw new Error("Exhausted fetch retries");
}

interface GreenhouseJob {
  id: number;
  title: string;
  absolute_url: string;
  updated_at?: string;
  location?: { name?: string };
}

export async function normalizeGreenhouseJobs(
  boardToken: string,
  jobs: GreenhouseJob[],
  sourceId: string
): Promise<OpportunityRecord[]> {
  const nowIst = getNowIstIso();
  const records: OpportunityRecord[] = [];
  for (const job of jobs.slice(0, 25)) {
    const title = job.title?.trim();
    if (!title || !job.absolute_url) continue;
    const hash = await sha256Hex(`${boardToken}|${job.id}|${job.updated_at ?? ""}|${title}`);
    const location = job.location?.name || "India";
    const candidate: OpportunityRecord = {
      id: `gh-${boardToken}-${job.id}`,
      slug: `${slugify(title)}-${job.id}`,
      canonicalKey: `greenhouse|${boardToken}|${job.id}`,
      title,
      organization: `${boardToken} (Official Career Board)`,
      category: "private-jobs",
      sector: "private",
      jobType: "full-time",
      advtNumber: `GH-${boardToken}-${job.id}`,
      shortSummary: `Official career opening at ${boardToken} (${location}) fetched via Greenhouse Job Board API.`,
      state: detectIndianStateFromLocation(location),
      district: location,
      qualifications: ["Graduate"],
      eligibleCategories: ["All"],
      eligibleGender: "all",
      salaryOrBenefit: "As per Employer Official Career Page",
      applicationFeeSummary: "Free (Official Employer Application)",
      isFreeApplication: true,
      importantDates: [
        { label: "Updated On", date: (job.updated_at || nowIst).slice(0, 10) },
      ],
      selectionProcess: ["Employer Shortlisting & Interview"],
      requiredDocuments: ["Resume / CV", "Educational Certificates"],
      howToApplySteps: [
        "Review role description on the official employer Greenhouse board.",
        "Submit application directly on the verified official URL.",
      ],
      officialWebsiteUrl: job.absolute_url,
      officialApplyUrl: job.absolute_url,
      lastVerifiedAt: nowIst,
      verificationStatus: "verified",
      currentStage: "Application Open",
      lifecycleEvents: [
        {
          id: `evt-gh-${job.id}`,
          stage: "Application Open",
          eventDate: (job.updated_at || nowIst).slice(0, 10),
          summary: "Imported from official Greenhouse Job Board API.",
          officialUrl: job.absolute_url,
          verifiedAt: nowIst,
          isVerifiedOfficialEvent: true,
        },
      ],
      sourceId,
      contentHash: hash,
      isSampleData: false,
      tags: ["private job", boardToken.toLowerCase(), location.toLowerCase()],
      viewsCount: 0,
    };
    const validated = opportunityRecordSchema.safeParse(candidate);
    if (validated.success) records.push(validated.data);
  }
  return records;
}

interface LeverPosting {
  id: string;
  text: string;
  hostedUrl: string;
  createdAt?: number;
  categories?: {
    location?: string;
    team?: string;
    commitment?: string;
  };
}

export async function normalizeLeverJobs(
  companySlug: string,
  postings: LeverPosting[],
  sourceId: string
): Promise<OpportunityRecord[]> {
  const nowIst = getNowIstIso();
  const records: OpportunityRecord[] = [];
  for (const post of postings.slice(0, 25)) {
    const title = post.text?.trim();
    if (!title || !post.hostedUrl) continue;
    const location = post.categories?.location || "India";
    const hash = await sha256Hex(`lever|${companySlug}|${post.id}|${title}`);
    const dateStr = post.createdAt
      ? new Date(post.createdAt).toISOString().slice(0, 10)
      : nowIst.slice(0, 10);

    const candidate: OpportunityRecord = {
      id: `lv-${companySlug}-${post.id.slice(0, 16)}`,
      slug: `${slugify(title)}-${post.id.slice(0, 8)}`.toLowerCase(),
      canonicalKey: `lever|${companySlug}|${post.id}`,
      title,
      organization: `${companySlug} (Official Lever Career Board)`,
      category: "private-jobs",
      sector: "private",
      jobType: "full-time",
      advtNumber: `LEVER-${companySlug}`,
      shortSummary: `Official opening at ${companySlug} (${location}) synced via Lever Postings API.`,
      state: detectIndianStateFromLocation(location),
      district: location,
      qualifications: ["Graduate"],
      eligibleCategories: ["All"],
      eligibleGender: "all",
      salaryOrBenefit: "As per Employer Official Career Page",
      applicationFeeSummary: "Free (Official Employer Application)",
      isFreeApplication: true,
      importantDates: [{ label: "Posted On", date: dateStr }],
      selectionProcess: ["Resume Screening & Interview"],
      requiredDocuments: ["Updated Resume / CV"],
      howToApplySteps: [
        "Open the official company Lever career link.",
        "Upload your resume and submit your application directly.",
      ],
      officialWebsiteUrl: post.hostedUrl,
      officialApplyUrl: post.hostedUrl,
      lastVerifiedAt: nowIst,
      verificationStatus: "verified",
      currentStage: "Application Open",
      lifecycleEvents: [
        {
          id: `evt-lv-${post.id.slice(0, 12)}`,
          stage: "Application Open",
          eventDate: dateStr,
          summary: "Synced from official Lever Postings API.",
          officialUrl: post.hostedUrl,
          verifiedAt: nowIst,
          isVerifiedOfficialEvent: true,
        },
      ],
      sourceId,
      contentHash: hash,
      isSampleData: false,
      tags: ["private job", companySlug.toLowerCase(), location.toLowerCase()],
      viewsCount: 0,
    };
    const validated = opportunityRecordSchema.safeParse(candidate);
    if (validated.success) records.push(validated.data);
  }
  return records;
}

/** Lightweight, dependency-free RSS 2.0 / Atom XML parser for official feeds */
export async function parseRssFeedItems(
  xml: string,
  feedUrl: string,
  sourceId: string,
  overrideState?: string
): Promise<OpportunityRecord[]> {
  const nowIst = getNowIstIso();
  const records: OpportunityRecord[] = [];
  const itemMatches = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) ?? [];

  for (const rawItem of itemMatches.slice(0, 20)) {
    const titleMatch = rawItem.match(/<title(?:\s[^>]*)?>([\s\S]*?)<\/title>/i);
    const linkHrefMatch = rawItem.match(/<link[^>]+href=["']([^"']+)["'][^>]*\/?>/i);
    const linkTextMatch = rawItem.match(/<link(?:\s[^>]*)?>([\s\S]*?)<\/link>/i);
    const pubDateMatch = rawItem.match(/<(?:pubDate|updated|published)>([\s\S]*?)<\/(?:pubDate|updated|published)>/i);

    const rawTitle = (titleMatch?.[1] ?? "")
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .replace(/<[^>]+>/g, "")
      .trim();
    const rawLink = (linkHrefMatch?.[1] ?? linkTextMatch?.[1] ?? "")
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .trim();

    if (!rawTitle || !rawLink.startsWith("https://")) continue;

    const hash = await sha256Hex(`rss|${rawLink}|${rawTitle}`);
    const parsedDate = pubDateMatch?.[1]
      ? new Date(pubDateMatch[1].trim())
      : new Date();
    const isoDate = Number.isNaN(parsedDate.getTime())
      ? nowIst.slice(0, 10)
      : parsedDate.toISOString().slice(0, 10);

    const candidate: OpportunityRecord = {
      id: `rss-${hash.slice(0, 14)}`,
      slug: `${slugify(rawTitle)}-${hash.slice(0, 6)}`,
      canonicalKey: `rss|${rawLink}`,
      title: rawTitle.slice(0, 220),
      organization: new URL(feedUrl).hostname,
      category: rawTitle.toLowerCase().includes("result")
        ? "results"
        : rawTitle.toLowerCase().includes("admit")
          ? "admit-cards"
          : rawTitle.toLowerCase().includes("scheme") || rawTitle.toLowerCase().includes("yojana")
            ? "schemes"
            : "government-jobs",
      sector: "government",
      jobType: "full-time",
      advtNumber: "Official RSS Notice",
      shortSummary: `Official update published on ${new URL(feedUrl).hostname} (${isoDate}).`,
      state: overrideState || detectIndianStateFromLocation(rawTitle),
      qualifications: ["Check Official Notice"],
      eligibleCategories: ["All"],
      eligibleGender: "all",
      salaryOrBenefit: "As per Official Notice",
      applicationFeeSummary: "Check Official Notice",
      isFreeApplication: true,
      importantDates: [{ label: "Published Date", date: isoDate }],
      selectionProcess: ["As per Official Notification"],
      requiredDocuments: ["As per Official Notification"],
      howToApplySteps: ["Open the official link below to read full notice and apply."],
      officialWebsiteUrl: rawLink,
      officialApplyUrl: rawLink,
      lastVerifiedAt: nowIst,
      verificationStatus: "pending_review",
      currentStage: "Notification Released",
      lifecycleEvents: [
        {
          id: `evt-rss-${hash.slice(0, 8)}`,
          stage: "Notification Released",
          eventDate: isoDate,
          summary: "Imported from official RSS/Atom feed for verification.",
          officialUrl: rawLink,
          verifiedAt: nowIst,
          isVerifiedOfficialEvent: true,
        },
      ],
      sourceId,
      contentHash: hash,
      isSampleData: false,
      tags: ["rss", "india", (overrideState || detectIndianStateFromLocation(rawTitle)).toLowerCase()],
      viewsCount: 0,
    };

    const validated = opportunityRecordSchema.safeParse(candidate);
    if (validated.success) records.push(validated.data);
  }
  return records;
}

export async function normalizeDataGovRecords(
  resourceId: string,
  rows: Array<Record<string, unknown>>,
  sourceId: string
): Promise<OpportunityRecord[]> {
  const nowIst = getNowIstIso();
  const records: OpportunityRecord[] = [];
  for (let idx = 0; idx < Math.min(rows.length, 25); idx++) {
    const row = rows[idx];
    const title = String(
      row.title || row.scheme_name || row.post_name || row.name || ""
    ).trim();
    const urlCandidate = String(row.url || row.official_url || row.link || "").trim();
    if (!title || !urlCandidate.startsWith("https://")) continue;

    const org = String(row.department || row.organization || row.ministry || "Government of India").trim();
    const state = detectIndianStateFromLocation(String(row.state || title));
    const hash = await sha256Hex(`datagov|${resourceId}|${title}|${urlCandidate}`);
    const candidate: OpportunityRecord = {
      id: `dg-${resourceId.slice(0, 8)}-${hash.slice(0, 8)}`,
      slug: `${slugify(title)}-${hash.slice(0, 6)}`,
      canonicalKey: `datagov|${resourceId}|${hash.slice(0, 14)}`,
      title: title.slice(0, 220),
      organization: org.slice(0, 150),
      category: title.toLowerCase().includes("scholar")
        ? "scholarships"
        : title.toLowerCase().includes("scheme") || title.toLowerCase().includes("yojana")
          ? "schemes"
          : "government-jobs",
      sector: "government",
      jobType: "scheme",
      advtNumber: `OGD-${resourceId.slice(0, 12)}`,
      shortSummary: String(row.description || row.summary || `${title} — Official Open Government Dataset record.`).slice(0, 500),
      state,
      qualifications: ["Check Official Portal"],
      eligibleCategories: ["All"],
      eligibleGender: "all",
      salaryOrBenefit: String(row.benefit || row.salary || "As per Official Notice").slice(0, 200),
      applicationFeeSummary: "Check Official Portal",
      isFreeApplication: true,
      importantDates: [{ label: "Dataset Synced", date: nowIst.slice(0, 10) }],
      applicationDeadline:
        typeof row.last_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(row.last_date)
          ? row.last_date
          : undefined,
      selectionProcess: ["As per Official Guidelines"],
      requiredDocuments: ["As per Official Guidelines"],
      howToApplySteps: ["Open the verified official website link to review eligibility and apply."],
      officialWebsiteUrl: urlCandidate,
      officialApplyUrl: urlCandidate,
      lastVerifiedAt: nowIst,
      verificationStatus: "verified",
      currentStage: "Notification Released",
      lifecycleEvents: [
        {
          id: `evt-dg-${hash.slice(0, 8)}`,
          stage: "Notification Released",
          eventDate: nowIst.slice(0, 10),
          summary: "Imported from official data.gov.in open dataset.",
          officialUrl: urlCandidate,
          verifiedAt: nowIst,
          isVerifiedOfficialEvent: true,
        },
      ],
      sourceId,
      contentHash: hash,
      isSampleData: false,
      tags: ["data.gov.in", state.toLowerCase()],
      viewsCount: 0,
    };
    const validated = opportunityRecordSchema.safeParse(candidate);
    if (validated.success) records.push(validated.data);
  }
  return records;
}

export async function runSingleSourceIngestion(source: IngestionSource): Promise<AutomationJobLog> {
  const startedAt = getNowIstIso();
  const lockOwner = `runner-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const lockKey = `ingest:${source.id}`;

  const acquired = await repository.acquireLock(lockKey, lockOwner, 180);
  if (!acquired) {
    return {
      id: `log-${Date.now()}-${source.id}`,
      sourceId: source.id,
      sourceName: source.name,
      startedAt,
      finishedAt: getNowIstIso(),
      status: "locked",
      fetchedCount: 0,
      newCount: 0,
      updatedCount: 0,
      duplicateCount: 0,
      aiTokensUsed: 0,
      errorMessage: "Skipped: another worker holds the distributed lock.",
    };
  }

  try {
    if (!source.enabled || !source.permissionVerified) {
      return {
        id: `log-${Date.now()}-${source.id}`,
        sourceId: source.id,
        sourceName: source.name,
        startedAt,
        finishedAt: getNowIstIso(),
        status: "skipped_not_modified",
        fetchedCount: 0,
        newCount: 0,
        updatedCount: 0,
        duplicateCount: 0,
        aiTokensUsed: 0,
        errorMessage: "Source disabled or permission verification pending.",
      };
    }

    let records: OpportunityRecord[] = [];
    let rawBodyForHash = "";
    let aiTokensUsed = 0;

    if (source.id === "src-greenhouse") {
      const tokens = (process.env.GREENHOUSE_BOARD_TOKENS || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      if (tokens.length === 0) {
        return {
          id: `log-${Date.now()}-${source.id}`,
          sourceId: source.id,
          sourceName: source.name,
          startedAt,
          finishedAt: getNowIstIso(),
          status: "skipped_not_modified",
          fetchedCount: 0,
          newCount: 0,
          updatedCount: 0,
          duplicateCount: 0,
          aiTokensUsed: 0,
          errorMessage: "GREENHOUSE_BOARD_TOKENS not configured.",
        };
      }

      for (const token of tokens) {
        const res = await fetchWithRetry(
          `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(token)}/jobs`,
          { etag: source.lastEtag, lastModified: source.lastModified }
        );
        if (res.status === 304) continue;
        rawBodyForHash += res.body;
        const parsed = JSON.parse(res.body) as { jobs?: GreenhouseJob[] };
        records.push(...(await normalizeGreenhouseJobs(token, parsed.jobs ?? [], source.id)));
      }
    } else if (source.id === "src-lever") {
      const slugs = (process.env.LEVER_COMPANY_SLUGS || "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      if (slugs.length === 0) {
        return {
          id: `log-${Date.now()}-${source.id}`,
          sourceId: source.id,
          sourceName: source.name,
          startedAt,
          finishedAt: getNowIstIso(),
          status: "skipped_not_modified",
          fetchedCount: 0,
          newCount: 0,
          updatedCount: 0,
          duplicateCount: 0,
          aiTokensUsed: 0,
          errorMessage: "LEVER_COMPANY_SLUGS not configured.",
        };
      }

      for (const slug of slugs) {
        const res = await fetchWithRetry(
          `https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`
        );
        rawBodyForHash += res.body;
        const parsed = JSON.parse(res.body) as LeverPosting[];
        records.push(...(await normalizeLeverJobs(slug, Array.isArray(parsed) ? parsed : [], source.id)));
      }
    } else if (source.id === "src-datagov") {
      const apiKey = process.env.DATA_GOV_IN_API_KEY?.trim();
      const resourceIds = (process.env.DATA_GOV_IN_RESOURCE_IDS || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (!apiKey || resourceIds.length === 0) {
        return {
          id: `log-${Date.now()}-${source.id}`,
          sourceId: source.id,
          sourceName: source.name,
          startedAt,
          finishedAt: getNowIstIso(),
          status: "skipped_not_modified",
          fetchedCount: 0,
          newCount: 0,
          updatedCount: 0,
          duplicateCount: 0,
          aiTokensUsed: 0,
          errorMessage: "DATA_GOV_IN_API_KEY or DATA_GOV_IN_RESOURCE_IDS not configured.",
        };
      }
      for (const rid of resourceIds) {
        const res = await fetchWithRetry(
          `https://api.data.gov.in/resource/${encodeURIComponent(rid)}?api-key=${encodeURIComponent(
            apiKey
          )}&format=json&limit=25`
        );
        rawBodyForHash += res.body;
        const parsed = JSON.parse(res.body) as { records?: Array<Record<string, unknown>> };
        if (Array.isArray(parsed.records)) {
          records.push(...(await normalizeDataGovRecords(rid, parsed.records, source.id)));
        }
      }
    } else if (source.id === "src-rss-india") {
      const feedUrls = (process.env.RSS_FEED_URLS || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      let stateFeedEntries: Array<[string, string]> = [];
      if (process.env.STATE_RSS_FEEDS_JSON) {
        try {
          const parsedMap = JSON.parse(process.env.STATE_RSS_FEEDS_JSON) as Record<string, string>;
          stateFeedEntries = Object.entries(parsedMap).filter(
            ([st, u]) => Boolean(st && typeof u === "string" && u.startsWith("https://"))
          );
        } catch {
          // Ignore malformed STATE_RSS_FEEDS_JSON
        }
      }

      if (feedUrls.length === 0 && stateFeedEntries.length === 0) {
        return {
          id: `log-${Date.now()}-${source.id}`,
          sourceId: source.id,
          sourceName: source.name,
          startedAt,
          finishedAt: getNowIstIso(),
          status: "skipped_not_modified",
          fetchedCount: 0,
          newCount: 0,
          updatedCount: 0,
          duplicateCount: 0,
          aiTokensUsed: 0,
          errorMessage: "RSS_FEED_URLS or STATE_RSS_FEEDS_JSON not configured.",
        };
      }
      for (const url of feedUrls) {
        const res = await fetchWithRetry(url);
        rawBodyForHash += res.body;
        records.push(...(await parseRssFeedItems(res.body, url, source.id)));
      }
      for (const [stateName, url] of stateFeedEntries) {
        const res = await fetchWithRetry(url);
        rawBodyForHash += res.body;
        records.push(...(await parseRssFeedItems(res.body, url, source.id, stateName)));
      }
    } else if (source.kind === "manual") {
      return {
        id: `log-${Date.now()}-${source.id}`,
        sourceId: source.id,
        sourceName: source.name,
        startedAt,
        finishedAt: getNowIstIso(),
        status: "skipped_not_modified",
        fetchedCount: 0,
        newCount: 0,
        updatedCount: 0,
        duplicateCount: 0,
        aiTokensUsed: 0,
      };
    } else {
      const res = await fetchWithRetry(source.endpointUrl, {
        etag: source.lastEtag,
        lastModified: source.lastModified,
      });
      if (res.status === 304) {
        await repository.updateSource(source.id, {
          lastRunAt: getNowIstIso(),
          lastStatus: "healthy",
          consecutiveFailures: 0,
        });
        return {
          id: `log-${Date.now()}-${source.id}`,
          sourceId: source.id,
          sourceName: source.name,
          startedAt,
          finishedAt: getNowIstIso(),
          status: "skipped_not_modified",
          fetchedCount: 0,
          newCount: 0,
          updatedCount: 0,
          duplicateCount: 0,
          aiTokensUsed: 0,
        };
      }
      rawBodyForHash = res.body;
      const hash = await sha256Hex(rawBodyForHash);
      if (source.lastContentHash === hash) {
        return {
          id: `log-${Date.now()}-${source.id}`,
          sourceId: source.id,
          sourceName: source.name,
          startedAt,
          finishedAt: getNowIstIso(),
          status: "skipped_not_modified",
          fetchedCount: 0,
          newCount: 0,
          updatedCount: 0,
          duplicateCount: 0,
          aiTokensUsed: 0,
        };
      }

      await recordPrivateSnapshotMetadata({
        sourceId: source.id,
        contentHash: hash,
        byteLength: rawBodyForHash.length,
        payloadText: rawBodyForHash.slice(0, 200_000),
      });

      if (isGeminiConfigured()) {
        const aiExtracted = await extractOpportunityFromTextWithAi(
          rawBodyForHash,
          source.endpointUrl
        );
        aiTokensUsed = 1200;
        if (aiExtracted && typeof aiExtracted.title === "string" && aiExtracted.title.length >= 5) {
          const nowIst = getNowIstIso();
          const candidate: OpportunityRecord = {
            id: `ai-${source.id}-${hash.slice(0, 10)}`,
            slug: `${slugify(aiExtracted.title)}-${hash.slice(0, 6)}`,
            canonicalKey: `ai|${source.id}|${hash.slice(0, 16)}`,
            title: aiExtracted.title.slice(0, 220),
            organization:
              typeof aiExtracted.organization === "string" && aiExtracted.organization.length >= 2
                ? aiExtracted.organization
                : source.name,
            category: source.category,
            sector: "government",
            jobType: "full-time",
            advtNumber:
              typeof aiExtracted.advtNumber === "string" && aiExtracted.advtNumber
                ? aiExtracted.advtNumber
                : "Official Notice",
            shortSummary:
              typeof aiExtracted.shortSummary === "string" && aiExtracted.shortSummary.length >= 10
                ? aiExtracted.shortSummary
                : `Extracted update from ${source.name}.`,
            state: detectIndianStateFromLocation(aiExtracted.title),
            qualifications: Array.isArray(aiExtracted.qualifications) && aiExtracted.qualifications.length > 0
              ? aiExtracted.qualifications.map(String)
              : ["Check Official Notice"],
            eligibleCategories: ["All"],
            eligibleGender: "all",
            salaryOrBenefit: "As per Official Notice",
            applicationFeeSummary: "Check Official Notice",
            isFreeApplication: true,
            importantDates: [{ label: "Extracted On", date: nowIst.slice(0, 10) }],
            applicationDeadline:
              typeof aiExtracted.applicationDeadline === "string" &&
              /^\d{4}-\d{2}-\d{2}$/.test(aiExtracted.applicationDeadline)
                ? aiExtracted.applicationDeadline
                : undefined,
            selectionProcess: ["As per Official Notification"],
            requiredDocuments: ["As per Official Notification"],
            howToApplySteps: ["Verify details on the official website before applying."],
            officialWebsiteUrl: source.endpointUrl,
            officialApplyUrl: source.endpointUrl,
            lastVerifiedAt: nowIst,
            verificationStatus: "pending_review",
            currentStage: "Notification Released",
            lifecycleEvents: [
              {
                id: `evt-ai-${hash.slice(0, 8)}`,
                stage: "Notification Released",
                eventDate: nowIst.slice(0, 10),
                summary: "AI-structured draft queued for admin verification.",
                officialUrl: source.endpointUrl,
                verifiedAt: nowIst,
                isVerifiedOfficialEvent: false,
              },
            ],
            sourceId: source.id,
            contentHash: hash,
            isSampleData: false,
            tags: ["ai-extracted", source.category],
            viewsCount: 0,
          };
          const validated = opportunityRecordSchema.safeParse(candidate);
          if (validated.success) records.push(validated.data);
        }
      }
    }

    let newCount = 0;
    let updatedCount = 0;
    let duplicateCount = 0;

    for (const rec of records) {
      const outcome = await repository.upsertOpportunity(rec);
      if (outcome.status === "created") newCount += 1;
      else if (outcome.status === "updated") updatedCount += 1;
      else duplicateCount += 1;
    }

    const finishedAt = getNowIstIso();
    const contentHash = rawBodyForHash ? await sha256Hex(rawBodyForHash) : source.lastContentHash;

    await repository.updateSource(source.id, {
      lastRunAt: finishedAt,
      lastSuccessAt: finishedAt,
      lastStatus: "healthy",
      consecutiveFailures: 0,
      lastError: undefined,
      lastContentHash: contentHash,
    });

    const log: AutomationJobLog = {
      id: `log-${Date.now()}-${source.id}`,
      sourceId: source.id,
      sourceName: source.name,
      startedAt,
      finishedAt,
      status: "success",
      fetchedCount: records.length,
      newCount,
      updatedCount,
      duplicateCount,
      aiTokensUsed,
    };
    await repository.addAutomationLog(log);
    return log;
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown source ingestion error";
    const failures = source.consecutiveFailures + 1;
    const finishedAt = getNowIstIso();

    const parserSuggestion =
      errorMessage.includes("JSON") || errorMessage.includes("layout")
        ? "Layout or payload structure changed. Review raw snapshot and approve updated parser rule before deployment."
        : undefined;

    await repository.updateSource(source.id, {
      lastRunAt: finishedAt,
      lastStatus: failures >= 3 ? "degraded" : source.lastStatus,
      consecutiveFailures: failures,
      lastError: errorMessage,
    });

    if (failures >= 3) {
      await sendTelegramAdminAlert(
        `Source "${source.name}" (${source.id}) failed ${failures} consecutive times.\nError: ${errorMessage}`
      );
    }

    const log: AutomationJobLog = {
      id: `log-${Date.now()}-${source.id}`,
      sourceId: source.id,
      sourceName: source.name,
      startedAt,
      finishedAt,
      status: "failed",
      fetchedCount: 0,
      newCount: 0,
      updatedCount: 0,
      duplicateCount: 0,
      aiTokensUsed: 0,
      errorMessage,
      parserSuggestion,
    };
    await repository.addAutomationLog(log);
    return log;
  } finally {
    await repository.releaseLock(lockKey, lockOwner);
  }
}

export async function runAutomationBatch(sourceIds?: string[]): Promise<AutomationJobLog[]> {
  const allSources = await repository.listSources();
  const targets = sourceIds?.length
    ? allSources.filter((s) => sourceIds.includes(s.id))
    : allSources.filter((s) => s.enabled && s.permissionVerified);

  const settled = await Promise.allSettled(targets.map((s) => runSingleSourceIngestion(s)));
  return settled.map((res, idx) =>
    res.status === "fulfilled"
      ? res.value
      : {
          id: `log-${Date.now()}-${idx}`,
          sourceId: targets[idx]?.id ?? "unknown",
          sourceName: targets[idx]?.name ?? "Unknown",
          startedAt: getNowIstIso(),
          finishedAt: getNowIstIso(),
          status: "failed",
          fetchedCount: 0,
          newCount: 0,
          updatedCount: 0,
          duplicateCount: 0,
          aiTokensUsed: 0,
          errorMessage: res.reason instanceof Error ? res.reason.message : "Unhandled failure",
        }
  );
}

export async function checkAndExpireDeadlinesIst(): Promise<{
  checked: number;
  closedCount: number;
  archivedCount: number;
}> {
  const records = await repository.listOpportunities({ includeUnverified: true });
  const archiveAfterDays = Math.max(7, Number(process.env.ARCHIVE_AFTER_DAYS || "30"));
  let closedCount = 0;
  let archivedCount = 0;

  for (const item of records) {
    if (!item.applicationDeadline) continue;
    const daysRemaining = daysUntilDeadlineIst(item.applicationDeadline);

    if (item.currentStage === "Application Open" && isDeadlineExpiredIst(item.applicationDeadline)) {
      await repository.updateOpportunityById(item.id, {
        currentStage: "Application Closed",
        lifecycleEvents: [
          ...item.lifecycleEvents,
          {
            id: `evt-close-${Date.now()}`,
            stage: "Application Closed",
            eventDate: item.applicationDeadline,
            summary: "Application window closed automatically after deadline (Asia/Kolkata).",
            officialUrl: item.officialWebsiteUrl,
            verifiedAt: getNowIstIso(),
            isVerifiedOfficialEvent: true,
          },
        ],
      });
      closedCount += 1;
    }

    if (
      daysRemaining !== null &&
      daysRemaining < -archiveAfterDays &&
      item.verificationStatus !== "archived"
    ) {
      await repository.updateOpportunityById(item.id, {
        verificationStatus: "archived",
        currentStage: "Archived",
      });
      archivedCount += 1;
    }
  }

  return { checked: records.length, closedCount, archivedCount };
}
