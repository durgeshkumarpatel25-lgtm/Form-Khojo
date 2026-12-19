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

export const repository = {
  async listOpportunities(options?: { includeUnverified?: boolean }): Promise<OpportunityRecord[]> {
    const mode = getDataMode();
    const adapter = process.env.DB_ADAPTER || "memory";

    if (adapter === "mongodb") {
      const db = await getMongoDb();
      if (db) {
        const query: Filter<OpportunityRecord> = options?.includeUnverified
          ? {}
          : { verificationStatus: "verified" };
        const docs = await db
          .collection<OpportunityRecord>("opportunities")
          .find(query, { projection: { _id: 0 } })
          .sort({ lastVerifiedAt: -1 })
          .toArray();
        return mode === "production" ? docs.filter((d) => !d.isSampleData) : docs;
      }
    }

    const mem = getMemoryDb();
    return mem.opportunities.filter((item) => {
      if (mode === "production" && item.isSampleData) return false;
      if (!options?.includeUnverified && item.verificationStatus !== "verified") return false;
      return true;
    });
  },

  async getOpportunityBySlug(slug: string): Promise<OpportunityRecord | null> {
    const list = await this.listOpportunities({ includeUnverified: true });
    return list.find((o) => o.slug === slug) ?? null;
  },

  async upsertOpportunity(record: OpportunityRecord): Promise<{ status: "created" | "updated" | "unchanged" }> {
    const adapter = process.env.DB_ADAPTER || "memory";
    if (adapter === "mongodb") {
      const db = await getMongoDb();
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
    }

    const mem = getMemoryDb();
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
    const adapter = process.env.DB_ADAPTER || "memory";
    if (adapter === "mongodb") {
      const db = await getMongoDb();
      if (db) {
        await db.collection("opportunities").updateOne({ id }, { $set: patch });
        return (await db
          .collection<OpportunityRecord>("opportunities")
          .findOne({ id }, { projection: { _id: 0 } })) as OpportunityRecord | null;
      }
    }

    const mem = getMemoryDb();
    const idx = mem.opportunities.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    mem.opportunities[idx] = { ...mem.opportunities[idx], ...patch };
    return mem.opportunities[idx];
  },

  async listSources(): Promise<IngestionSource[]> {
    const mem = getMemoryDb();
    return mem.sources;
  },

  async updateSource(id: string, patch: Partial<IngestionSource>): Promise<IngestionSource | null> {
    const mem = getMemoryDb();
    const idx = mem.sources.findIndex((s) => s.id === id);
    if (idx === -1) return null;
    mem.sources[idx] = { ...mem.sources[idx], ...patch };
    return mem.sources[idx];
  },

  async addAutomationLog(log: AutomationJobLog): Promise<void> {
    const mem = getMemoryDb();
    mem.automationLogs.unshift(log);
    if (mem.automationLogs.length > 200) mem.automationLogs.length = 200;
  },

  async listAutomationLogs(limit = 30): Promise<AutomationJobLog[]> {
    return getMemoryDb().automationLogs.slice(0, limit);
  },

  async acquireLock(lockKey: string, ownerId: string, ttlSeconds = 300): Promise<boolean> {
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
    const mem = getMemoryDb();
    const existing = mem.locks.get(lockKey);
    if (existing && existing.ownerId === ownerId) {
      mem.locks.delete(lockKey);
    }
  },

  async findUserByEmail(email: string): Promise<StoredUser | null> {
    const normalized = email.toLowerCase().trim();
    const adapter = process.env.DB_ADAPTER || "memory";
    if (adapter === "mongodb") {
      const db = await getMongoDb();
      if (db) {
        return (await db
          .collection<StoredUser>("users")
          .findOne({ email: normalized }, { projection: { _id: 0 } })) as StoredUser | null;
      }
    }
    return getMemoryDb().users.find((u) => u.email === normalized) ?? null;
  },

  async createUser(user: StoredUser): Promise<UserProfile> {
    const clean: StoredUser = { ...user, email: user.email.toLowerCase().trim() };
    const adapter = process.env.DB_ADAPTER || "memory";
    if (adapter === "mongodb") {
      const db = await getMongoDb();
      if (db) {
        await db.collection<StoredUser>("users").insertOne({ ...clean });
      }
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
    const adapter = process.env.DB_ADAPTER || "memory";
    if (adapter === "mongodb") {
      const db = await getMongoDb();
      if (db) {
        await db.collection("users").updateOne({ id }, { $set: patch });
        const doc = await db
          .collection<StoredUser>("users")
          .findOne({ id }, { projection: { _id: 0, passwordHash: 0 } });
        return doc as UserProfile | null;
      }
    }
    const mem = getMemoryDb();
    const idx = mem.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    mem.users[idx] = { ...mem.users[idx], ...patch };
    const { passwordHash: _omit, ...profile } = mem.users[idx];
    return profile;
  },

  async deleteUserById(id: string): Promise<boolean> {
    const adapter = process.env.DB_ADAPTER || "memory";
    if (adapter === "mongodb") {
      const db = await getMongoDb();
      if (db) {
        const res = await db.collection("users").deleteOne({ id });
        return res.deletedCount > 0;
      }
    }
    const mem = getMemoryDb();
    const before = mem.users.length;
    mem.users = mem.users.filter((u) => u.id !== id);
    return mem.users.length < before;
  },

  async addFeedback(entry: FeedbackSubmission): Promise<void> {
    getMemoryDb().feedback.unshift(entry);
  },

  async listFeedback(): Promise<FeedbackSubmission[]> {
    return getMemoryDb().feedback;
  },

  async addAuditLog(entry: AuditLogEntry): Promise<void> {
    getMemoryDb().auditLogs.unshift(entry);
  },

  async listAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
    return getMemoryDb().auditLogs.slice(0, limit);
  },

  async recordAiTokens(tokens: number): Promise<{ allowed: boolean; usedToday: number; limit: number }> {
    const mem = getMemoryDb();
    const today = getNowIstIso().slice(0, 10);
    if (mem.aiTokensDate !== today) {
      mem.aiTokensDate = today;
      mem.aiTokensToday = 0;
    }
    const limit = Number(process.env.AI_DAILY_TOKEN_LIMIT || "150000");
    if (mem.aiTokensToday + tokens > limit) {
      return { allowed: false, usedToday: mem.aiTokensToday, limit };
    }
    mem.aiTokensToday += tokens;
    return { allowed: true, usedToday: mem.aiTokensToday, limit };
  },

  async getAiTokenUsage(): Promise<{ usedToday: number; limit: number }> {
    const mem = getMemoryDb();
    const today = getNowIstIso().slice(0, 10);
    if (mem.aiTokensDate !== today) {
      mem.aiTokensDate = today;
      mem.aiTokensToday = 0;
    }
    return {
      usedToday: mem.aiTokensToday,
      limit: Number(process.env.AI_DAILY_TOKEN_LIMIT || "150000"),
    };
  },

  async addPushSubscription(sub: {
    id: string;
    endpoint: string;
    keys: Record<string, string>;
    topics: string[];
  }): Promise<void> {
    const mem = getMemoryDb();
    const existing = mem.pushSubscriptions.findIndex((s) => s.endpoint === sub.endpoint);
    if (existing >= 0) mem.pushSubscriptions[existing] = sub;
    else mem.pushSubscriptions.push(sub);
  },
};
