import { extractOpportunityFromTextWithAi, isGeminiConfigured } from "@/lib/ai/gemini";
import { repository } from "@/lib/db/repository";
import { validateSafeExternalUrl } from "@/lib/security/ssrf";
import type { AutomationJobLog, IngestionSource, OpportunityRecord } from "@/lib/types";
import { getNowIstIso, isDeadlineExpiredIst } from "@/lib/utils/date";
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

async function normalizeGreenhouseJobs(
  boardToken: string,
  jobs: GreenhouseJob[],
  sourceId: string
): Promise<OpportunityRecord[]> {
  const nowIst = getNowIstIso();
  const records: OpportunityRecord[] = [];
  for (const job of jobs.slice(0, 20)) {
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
      state: location.toLowerCase().includes("noida")
        ? "Uttar Pradesh"
        : location.toLowerCase().includes("delhi")
          ? "Delhi"
          : "All India",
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
      verificationStatus: "pending_review",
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
        const normalized = await normalizeGreenhouseJobs(token, parsed.jobs ?? [], source.id);
        records.push(...normalized);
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
      });

      if (isGeminiConfigured()) {
        await extractOpportunityFromTextWithAi(rawBodyForHash, source.endpointUrl);
        aiTokensUsed = 1200;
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

/** Runs all active sources independently so one failure never stops other sources */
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

/**
 * Transitions expired active applications to "Application Closed" without deleting historical records.
 */
export async function checkAndExpireDeadlinesIst(): Promise<{ checked: number; closedCount: number }> {
  const records = await repository.listOpportunities({ includeUnverified: true });
  let closedCount = 0;

  for (const item of records) {
    if (
      item.currentStage === "Application Open" &&
      item.applicationDeadline &&
      isDeadlineExpiredIst(item.applicationDeadline)
    ) {
      await repository.updateOpportunityById(item.id, {
        currentStage: "Application Closed",
        lifecycleEvents: [
          ...item.lifecycleEvents,
          {
            id: `evt-close-${Date.now()}`,
            stage: "Application Closed",
            eventDate: item.applicationDeadline,
            summary: "Application window closed based on verified deadline (Asia/Kolkata).",
            officialUrl: item.officialWebsiteUrl,
            verifiedAt: getNowIstIso(),
            isVerifiedOfficialEvent: true,
          },
        ],
      });
      closedCount += 1;
    }
  }

  return { checked: records.length, closedCount };
}
