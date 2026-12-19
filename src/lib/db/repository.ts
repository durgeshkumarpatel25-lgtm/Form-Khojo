import type { Filter } from "mongodb";
import { SAMPLE_OPPORTUNITIES } from "@/data/sample-opportunities";
import type {
  AuditLogEntry,
  AutomationJobLog,
  FeedbackSubmission,
  IngestionSource,
  OpportunityRecord,
  TrackedOpportunity,
  UserProfile,
} from "@/lib/types";
import { getNowIstIso } from "@/lib/utils/date";
import { getMongoDb } from "./mongodb";

export type DataMode = "sample" | "production";

export function getDataMode(): DataMode {
  return process.env.NEXT_PUBLIC_DATA_MODE === "sample" ? "sample" : "production";
}

interface StoredUser extends UserProfile {
  passwordHash: string;
}

interface MemoryDatabaseState {
  opportunities: OpportunityRecord[];
  sources: IngestionSource[];
  automationLogs: AutomationJobLog[];
  users: StoredUser[];
  feedback: FeedbackSubmission[];
  auditLogs: AuditLogEntry[];
  aiTokensToday: number;
  aiTokensDate: string;
  locks: Map<string, { ownerId: string; expiresAtMs: number }>;
  pushSubscriptions: Array<{ id: string; endpoint: string; keys: Record<string, string>; topics: string[] }>;
  oppCache?: { expiresAt: number; data: OpportunityRecord[] };
}

const DEFAULT_SOURCES: IngestionSource[] = [
  {
    id: "src-myscheme",
    name: "myScheme Official Portal Evaluation",
    priority: 1,
    kind: "official_api",
    category: "schemes",
    endpointUrl: "https://www.myscheme.gov.in",
    scheduleCron: "0 2 * * *",
    enabled: false,
    permissionVerified: false,
    permissionNotes: "Verify API terms & public catalog authorization before enabling.",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-ssc",
    name: "Staff Selection Commission (SSC)",
    priority: 4,
    kind: "permitted_webpage",
    category: "government-jobs",
    endpointUrl: "https://ssc.gov.in",
    scheduleCron: "0 */3 * * *",
    enabled: false,
    permissionVerified: false,
    permissionNotes: "Check robots.txt and official notice feed availability before enabling.",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-upsc",
    name: "UPSC Official Notices & Results",
    priority: 2,
    kind: "rss",
    category: "results",
    endpointUrl: "https://upsc.gov.in",
    scheduleCron: "0 */3 * * *",
    enabled: false,
    permissionVerified: false,
    permissionNotes: "Verify RSS / public notice endpoint availability.",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-rrb",
    name: "Railway Recruitment Boards (RRB)",
    priority: 4,
    kind: "permitted_webpage",
    category: "admit-cards",
    endpointUrl: "https://www.rrbcdg.gov.in",
    scheduleCron: "0 */3 * * *",
    enabled: false,
    permissionVerified: false,
    permissionNotes: "Regional board notices; enable only after verifying crawl policy.",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-nsp",
    name: "National Scholarship Portal (NSP)",
    priority: 3,
    kind: "open_dataset",
    category: "scholarships",
    endpointUrl: "https://scholarships.gov.in",
    scheduleCron: "0 3 * * *",
    enabled: false,
    permissionVerified: false,
    permissionNotes: "Prefer data.gov.in open dataset APIs with DATA_GOV_IN_API_KEY.",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-pmkisan",
    name: "PM Kisan Official Information",
    priority: 3,
    kind: "open_dataset",
    category: "schemes",
    endpointUrl: "https://pmkisan.gov.in",
    scheduleCron: "0 4 * * *",
    enabled: false,
    permissionVerified: false,
    permissionNotes: "Reference public portal guidelines; do not scrape beneficiary private forms.",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-greenhouse",
    name: "Greenhouse Job Board Public API (All India)",
    priority: 5,
    kind: "employer_feed",
    category: "private-jobs",
    endpointUrl: "https://boards-api.greenhouse.io/v1/boards",
    scheduleCron: "0 */6 * * *",
    enabled: true,
    permissionVerified: true,
    permissionNotes: "Public documented Greenhouse Job Board API (configure GREENHOUSE_BOARD_TOKENS).",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-lever",
    name: "Lever Public Postings API (All India)",
    priority: 5,
    kind: "employer_feed",
    category: "private-jobs",
    endpointUrl: "https://api.lever.co/v0/postings",
    scheduleCron: "0 */6 * * *",
    enabled: true,
    permissionVerified: true,
    permissionNotes: "Public documented Lever Postings JSON API (configure LEVER_COMPANY_SLUGS).",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-datagov",
    name: "data.gov.in Open Government Dataset API",
    priority: 3,
    kind: "open_dataset",
    category: "schemes",
    endpointUrl: "https://api.data.gov.in/resource",
    scheduleCron: "0 2 * * *",
    enabled: true,
    permissionVerified: true,
    permissionNotes: "Official Indian OGD API (configure DATA_GOV_IN_API_KEY & DATA_GOV_IN_RESOURCE_IDS).",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-rss-india",
    name: "Official RSS / Atom Feeds (All India & State Portals)",
    priority: 2,
    kind: "rss",
    category: "government-jobs",
    endpointUrl: "https://pib.gov.in",
    scheduleCron: "0 */3 * * *",
    enabled: true,
    permissionVerified: true,
    permissionNotes: "Official public RSS feeds (configure RSS_FEED_URLS).",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-cgvyapam",
    name: "Chhattisgarh CG Vyapam & CGPSC State Portal",
    priority: 4,
    kind: "permitted_webpage",
    category: "government-jobs",
    endpointUrl: "https://vyapamcg.cgstate.gov.in",
    scheduleCron: "0 */3 * * *",
    enabled: false,
    permissionVerified: false,
    permissionNotes: "Chhattisgarh state board; verify public notice feed permissions before enabling automated HTML fetch.",
    consecutiveFailures: 0,
    lastStatus: "never_run",
  },
  {
    id: "src-manual-admin",
    name: "Manual Admin Verified Submission",
    priority: 6,
    kind: "manual",
    category: "government-jobs",
    endpointUrl: "https://formkhojo.in/admin",
    scheduleCron: "manual",
    enabled: true,
    permissionVerified: true,
    permissionNotes: "Human-verified entries submitted by authorized editors.",
    consecutiveFailures: 0,
    lastStatus: "healthy",
  },
];

const globalForDb = globalThis as unknown as { __formkhojoMemoryDb?: MemoryDatabaseState };

function getMemoryDb(): MemoryDatabaseState {
  if (!globalForDb.__formkhojoMemoryDb) {
    globalForDb.__formkhojoMemoryDb = {
      opportunities: [...SAMPLE_OPPORTUNITIES],
      sources: DEFAULT_SOURCES.map((s) => ({ ...s })),
      automationLogs: [],
      users: [],
      feedback: [],
      auditLogs: [],
      aiTokensToday: 0,
      aiTokensDate: getNowIstIso().slice(0, 10),
      locks: new Map(),
      pushSubscriptions: [],
    };
  }
  return globalForDb.__formkhojoMemoryDb;
}

async function getActiveMongoDb() {
  const adapter = process.env.DB_ADAPTER || (process.env.MONGODB_URI ? "mongodb" : "memory");
  if (adapter !== "mongodb") return null;
  return getMongoDb();
}

export const repository = {
  async listOpportunities(options?: { includeUnverified?: boolean }): Promise<OpportunityRecord[]> {
    const mode = getDataMode();
    const mem = getMemoryDb();

    if (!options?.includeUnverified && mem.oppCache && mem.oppCache.expiresAt > Date.now()) {
      return mem.oppCache.data;
    }

    const db = await getActiveMongoDb();
    if (db) {
      const count = await db.collection("opportunities").estimatedDocumentCount();
      if (count === 0 && SAMPLE_OPPORTUNITIES.length > 0) {
        await db
          .collection<OpportunityRecord>("opportunities")
          .insertMany(SAMPLE_OPPORTUNITIES.map((o) => ({ ...o })))
          .catch(() => {});
      }

      const query: Filter<OpportunityRecord> = options?.includeUnverified
        ? {}
        : { verificationStatus: "verified" };
      const docs = await db
        .collection<OpportunityRecord>("opportunities")
        .find(query, { projection: { _id: 0 } })
        .sort({ lastVerifiedAt: -1 })
        .toArray();
      const filtered = mode === "production" ? docs.filter((d) => !d.isSampleData) : docs;
      if (!options?.includeUnverified) {
        mem.oppCache = { expiresAt: Date.now() + 60_000, data: filtered };
      }
      return filtered;
    }

    const res = mem.opportunities.filter((item) => {
      if (mode === "production" && item.isSampleData) return false;
      if (!options?.includeUnverified && item.verificationStatus !== "verified") return false;
      return true;
    });
    if (!options?.includeUnverified) {
      mem.oppCache = { expiresAt: Date.now() + 60_000, data: res };
    }
    return res;
  },

  async getOpportunityBySlug(slug: string): Promise<OpportunityRecord | null> {
    const db = await getActiveMongoDb();
    if (db) {
      const doc = await db
        .collection<OpportunityRecord>("opportunities")
        .findOne({ slug }, { projection: { _id: 0 } });
      if (doc) return doc;
    }
    const list = await this.listOpportunities({ includeUnverified: true });
    return list.find((o) => o.slug === slug) ?? null;
  },

  async upsertOpportunity(record: OpportunityRecord): Promise<{ status: "created" | "updated" | "unchanged" }> {
    const mem = getMemoryDb();
    mem.oppCache = undefined;

    const db = await getActiveMongoDb();
    if (db) {
      const existing = await db
        .collection<OpportunityRecord>("opportunities")
        .findOne({ canonicalKey: record.canonicalKey });
      if (existing && existing.contentHash === record.contentHash) {
        return { status: "unchanged" };
      }
      await db.collection("opportunities").updateOne(
        { canonicalKey: record.canonicalKey },
        { $set: record },
        { upsert: true }
      );
      return { status: existing ? "updated" : "created" };
    }

    const idx = mem.opportunities.findIndex((o) => o.canonicalKey === record.canonicalKey);
    if (idx === -1) {
      mem.opportunities.unshift(record);
      return { status: "created" };
    }
    if (mem.opportunities[idx].contentHash === record.contentHash) {
      return { status: "unchanged" };
    }
    mem.opportunities[idx] = { ...record, id: mem.opportunities[idx].id };
    return { status: "updated" };
  },

  async updateOpportunityById(
    id: string,
    patch: Partial<OpportunityRecord>
  ): Promise<OpportunityRecord | null> {
    const mem = getMemoryDb();
    mem.oppCache = undefined;

    const db = await getActiveMongoDb();
    if (db) {
      await db.collection("opportunities").updateOne({ id }, { $set: patch });
      return (await db
        .collection<OpportunityRecord>("opportunities")
        .findOne({ id }, { projection: { _id: 0 } })) as OpportunityRecord | null;
    }

    const idx = mem.opportunities.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    mem.opportunities[idx] = { ...mem.opportunities[idx], ...patch };
    return mem.opportunities[idx];
  },

  async listSources(): Promise<IngestionSource[]> {
    const db = await getActiveMongoDb();
    if (db) {
      const count = await db.collection("ingestion_sources").estimatedDocumentCount();
      if (count === 0) {
        await db
          .collection<IngestionSource>("ingestion_sources")
          .insertMany(DEFAULT_SOURCES.map((s) => ({ ...s })))
          .catch(() => {});
      }
      return db
        .collection<IngestionSource>("ingestion_sources")
        .find({}, { projection: { _id: 0 } })
        .sort({ priority: 1 })
        .toArray();
    }
    return getMemoryDb().sources;
  },

  async updateSource(id: string, patch: Partial<IngestionSource>): Promise<IngestionSource | null> {
    const db = await getActiveMongoDb();
    if (db) {
      await db.collection("ingestion_sources").updateOne({ id }, { $set: patch });
      return db
        .collection<IngestionSource>("ingestion_sources")
        .findOne({ id }, { projection: { _id: 0 } });
    }
    const mem = getMemoryDb();
    const idx = mem.sources.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    mem.sources[idx] = { ...mem.sources[idx], ...patch };
    return mem.sources[idx];
  },

  async addAutomationLog(log: AutomationJobLog): Promise<void> {
    const db = await getActiveMongoDb();
    if (db) {
      await db.collection<AutomationJobLog>("automation_logs").insertOne({ ...log });
      return;
    }
    const mem = getMemoryDb();
    mem.automationLogs.unshift(log);
    if (mem.automationLogs.length > 200) mem.automationLogs.length = 200;
  },

  async listAutomationLogs(limit = 30): Promise<AutomationJobLog[]> {
    const db = await getActiveMongoDb();
    if (db) {
      return db
        .collection<AutomationJobLog>("automation_logs")
        .find({}, { projection: { _id: 0 } })
        .sort({ startedAt: -1 })
        .limit(limit)
        .toArray();
    }
    return getMemoryDb().automationLogs.slice(0, limit);
  },

  async acquireLock(lockKey: string, ownerId: string, ttlSeconds = 300): Promise<boolean> {
    const db = await getActiveMongoDb();
    if (db) {
      const now = new Date();
      const expiresAt = new Date(now.getTime() + ttlSeconds * 1000);
      try {
        const res = await db.collection("job_locks").updateOne(
          {
            lockKey,
            $or: [{ expiresAt: { $lte: now } }, { ownerId }],
          },
          { $set: { lockKey, ownerId, expiresAt } },
          { upsert: true }
        );
        return res.acknowledged;
      } catch {
        return false;
      }
    }

    const mem = getMemoryDb();
    const now = Date.now();
    const existing = mem.locks.get(lockKey);
    if (existing && existing.expiresAtMs > now && existing.ownerId !== ownerId) {
      return false;
    }
    mem.locks.set(lockKey, { ownerId, expiresAtMs: now + ttlSeconds * 1000 });
    return true;
  },

  async releaseLock(lockKey: string, ownerId: string): Promise<void> {
    const db = await getActiveMongoDb();
    if (db) {
      await db.collection("job_locks").deleteOne({ lockKey, ownerId });
      return;
    }
    const mem = getMemoryDb();
    const existing = mem.locks.get(lockKey);
    if (existing && existing.ownerId === ownerId) {
      mem.locks.delete(lockKey);
    }
  },

  async findUserByEmail(email: string): Promise<StoredUser | null> {
    const normalized = email.toLowerCase().trim();
    const db = await getActiveMongoDb();
    if (db) {
      return (await db
        .collection<StoredUser>("users")
        .findOne({ email: normalized }, { projection: { _id: 0 } })) as StoredUser | null;
    }
    return getMemoryDb().users.find((u) => u.email === normalized) ?? null;
  },

  async createUser(user: StoredUser): Promise<UserProfile> {
    const clean: StoredUser = { ...user, email: user.email.toLowerCase().trim() };
    const db = await getActiveMongoDb();
    if (db) {
      await db.collection<StoredUser>("users").insertOne({ ...clean });
    } else {
      getMemoryDb().users.push(clean);
    }
    const { passwordHash: _omit, ...profile } = clean;
    return profile;
  },

  async updateUserById(
    id: string,
    patch: Partial<{ savedIds: string[]; tracked: TrackedOpportunity[]; state: string; preferredLanguage: string }>
  ): Promise<UserProfile | null> {
    const db = await getActiveMongoDb();
    if (db) {
      await db.collection("users").updateOne({ id }, { $set: patch });
      const doc = await db
        .collection<StoredUser>("users")
        .findOne({ id }, { projection: { _id: 0, passwordHash: 0 } });
      return doc as UserProfile | null;
    }
    const mem = getMemoryDb();
    const idx = mem.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    mem.users[idx] = { ...mem.users[idx], ...patch };
    const { passwordHash: _omit, ...profile } = mem.users[idx];
    return profile;
  },

  async deleteUserById(id: string): Promise<boolean> {
    const db = await getActiveMongoDb();
    if (db) {
      const res = await db.collection("users").deleteOne({ id });
      return res.deletedCount > 0;
    }
    const mem = getMemoryDb();
    const before = mem.users.length;
    mem.users = mem.users.filter((u) => u.id !== id);
    return mem.users.length < before;
  },

  async addFeedback(entry: FeedbackSubmission): Promise<void> {
    const db = await getActiveMongoDb();
    if (db) {
      await db.collection<FeedbackSubmission>("feedback_submissions").insertOne({ ...entry });
      return;
    }
    getMemoryDb().feedback.unshift(entry);
  },

  async listFeedback(): Promise<FeedbackSubmission[]> {
    const db = await getActiveMongoDb();
    if (db) {
      return db
        .collection<FeedbackSubmission>("feedback_submissions")
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(100)
        .toArray();
    }
    return getMemoryDb().feedback;
  },

  async addAuditLog(entry: AuditLogEntry): Promise<void> {
    const db = await getActiveMongoDb();
    if (db) {
      await db.collection<AuditLogEntry>("audit_logs").insertOne({ ...entry });
      return;
    }
    getMemoryDb().auditLogs.unshift(entry);
  },

  async listAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
    const db = await getActiveMongoDb();
    if (db) {
      return db
        .collection<AuditLogEntry>("audit_logs")
        .find({}, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(limit)
        .toArray();
    }
    return getMemoryDb().auditLogs.slice(0, limit);
  },

  async recordAiTokens(tokens: number): Promise<{ allowed: boolean; usedToday: number; limit: number }> {
    const today = getNowIstIso().slice(0, 10);
    const limit = Number(process.env.AI_DAILY_TOKEN_LIMIT || "150000");
    const db = await getActiveMongoDb();
    if (db) {
      const existing = await db.collection<{ date: string; used: number }>("ai_usage").findOne({ date: today });
      const usedToday = existing?.used ?? 0;
      if (usedToday + tokens > limit) {
        return { allowed: false, usedToday, limit };
      }
      await db.collection("ai_usage").updateOne(
        { date: today },
        { $inc: { used: tokens }, $setOnInsert: { date: today } },
        { upsert: true }
      );
      return { allowed: true, usedToday: usedToday + tokens, limit };
    }

    const mem = getMemoryDb();
    if (mem.aiTokensDate !== today) {
      mem.aiTokensDate = today;
      mem.aiTokensToday = 0;
    }
    if (mem.aiTokensToday + tokens > limit) {
      return { allowed: false, usedToday: mem.aiTokensToday, limit };
    }
    mem.aiTokensToday += tokens;
    return { allowed: true, usedToday: mem.aiTokensToday, limit };
  },

  async getAiTokenUsage(): Promise<{ usedToday: number; limit: number }> {
    const today = getNowIstIso().slice(0, 10);
    const limit = Number(process.env.AI_DAILY_TOKEN_LIMIT || "150000");
    const db = await getActiveMongoDb();
    if (db) {
      const doc = await db.collection<{ date: string; used: number }>("ai_usage").findOne({ date: today });
      return { usedToday: doc?.used ?? 0, limit };
    }

    const mem = getMemoryDb();
    if (mem.aiTokensDate !== today) {
      mem.aiTokensDate = today;
      mem.aiTokensToday = 0;
    }
    return { usedToday: mem.aiTokensToday, limit };
  },

  async addPushSubscription(sub: {
    id: string;
    endpoint: string;
    keys: Record<string, string>;
    topics: string[];
  }): Promise<void> {
    const db = await getActiveMongoDb();
    if (db) {
      await db.collection("push_subscriptions").updateOne(
        { endpoint: sub.endpoint },
        { $set: sub },
        { upsert: true }
      );
      return;
    }
    const mem = getMemoryDb();
    const existing = mem.pushSubscriptions.findIndex((s) => s.endpoint === sub.endpoint);
    if (existing >= 0) mem.pushSubscriptions[existing] = sub;
    else mem.pushSubscriptions.push(sub);
  },
};
