import type { OpportunityRecord, SearchFilters, SearchResult } from "@/lib/types";
import { daysUntilDeadlineIst, isDeadlineExpiredIst } from "@/lib/utils/date";
import { expandSearchTerms, fuzzyTokenMatches, normalizeQueryText } from "./hinglish";

const COMMON_TYPO_CORRECTIONS: Record<string, string> = {
  scholership: "scholarship",
  skolarship: "scholarship",
  goverment: "government",
  govrnment: "government",
  sarkri: "sarkari",
  admitcard: "admit card",
  yojna: "yojana",
  chattisgarh: "chhattisgarh",
  railwy: "railway",
};

function buildCorpus(item: OpportunityRecord): string {
  return [
    item.title,
    item.titleHi ?? "",
    item.organization,
    item.organizationHi ?? "",
    item.shortSummary,
    item.shortSummaryHi ?? "",
    item.state,
    item.district ?? "",
    item.category,
    item.sector,
    item.jobType,
    item.advtNumber,
    ...item.qualifications,
    ...item.tags,
  ]
    .join(" ")
    .toLowerCase();
}

function scoreRecord(item: OpportunityRecord, rawQuery: string, expandedTerms: string[]): number {
  if (!rawQuery.trim()) return 1;
  const corpus = buildCorpus(item);
  const corpusWords = normalizeQueryText(corpus).split(" ").filter(Boolean);
  const titleLower = `${item.title} ${item.titleHi ?? ""}`.toLowerCase();
  const normalizedQuery = normalizeQueryText(rawQuery);
  const queryTokens = normalizedQuery.split(" ").filter(Boolean);

  let score = 0;

  if (titleLower.includes(normalizedQuery)) score += 30;
  if (corpus.includes(normalizedQuery)) score += 15;

  for (const token of queryTokens) {
    if (titleLower.includes(token)) score += 10;
    else if (corpus.includes(token)) score += 5;
    else if (fuzzyTokenMatches(token, corpusWords)) score += 3;
  }

  for (const term of expandedTerms) {
    if (term.length >= 2 && corpus.includes(term)) {
      score += 2;
    }
  }

  return score;
}

export function searchOpportunities(
  records: OpportunityRecord[],
  filters: SearchFilters
): SearchResult {
  const page = Math.max(1, filters.page ?? 1);
  const limit = Math.min(50, Math.max(1, filters.limit ?? 12));

  const rawQuery = (filters.query ?? "").trim();
  let correctedQuery: string | undefined;
  const queryWords = normalizeQueryText(rawQuery).split(" ").filter(Boolean);
  const correctedWords = queryWords.map((w) => COMMON_TYPO_CORRECTIONS[w] ?? w);
  const effectiveQuery = correctedWords.join(" ");
  if (effectiveQuery && effectiveQuery !== normalizeQueryText(rawQuery)) {
    correctedQuery = effectiveQuery;
  }

  const expandedTerms = expandSearchTerms(effectiveQuery || rawQuery);

  // Filter strictly verified records & exclude expired unless explicitly requested
  const baseEligible = records.filter((item) => {
    if (item.verificationStatus !== "verified") return false;
    if (!filters.includeExpired && isDeadlineExpiredIst(item.applicationDeadline)) {
      // Admit cards / results / answer keys may not rely on applicationDeadline
      if (
        item.category === "government-jobs" ||
        item.category === "private-jobs" ||
        item.category === "schemes" ||
        item.category === "scholarships" ||
        item.category === "admissions"
      ) {
        return false;
      }
    }
    return true;
  });

  const filtered = baseEligible
    .filter((item) => {
      if (filters.category && filters.category !== "all" && item.category !== filters.category) {
        return false;
      }
      if (
        filters.state &&
        filters.state !== "All" &&
        item.state.toLowerCase() !== "all india" &&
        item.state.toLowerCase() !== filters.state.toLowerCase()
      ) {
        return false;
      }
      if (
        filters.district &&
        item.district &&
        item.district.toLowerCase() !== "all districts" &&
        !item.district.toLowerCase().includes(filters.district.toLowerCase())
      ) {
        return false;
      }
      if (filters.qualification) {
        const qNorm = filters.qualification.toLowerCase();
        const matchesQual = item.qualifications.some(
          (q) => q.toLowerCase().includes(qNorm) || q.toLowerCase() === "any"
        );
        if (!matchesQual) return false;
      }
      if (typeof filters.age === "number" && !Number.isNaN(filters.age)) {
        if (item.minAge && filters.age < item.minAge) return false;
        if (item.maxAge && filters.age > item.maxAge + 5) return false; // allow relaxation margin
      }
      if (filters.casteCategory) {
        const cat = filters.casteCategory.toLowerCase();
        const supportsCat = item.eligibleCategories.some(
          (c) => c.toLowerCase() === "all" || c.toLowerCase() === cat
        );
        if (!supportsCat) return false;
      }
      if (filters.gender && filters.gender !== "all") {
        if (item.eligibleGender !== "all" && item.eligibleGender !== filters.gender) {
          return false;
        }
      }
      if (typeof filters.minSalary === "number" && filters.minSalary > 0) {
        if ((item.salaryNumericMonthly ?? 0) < filters.minSalary) return false;
      }
      if (filters.jobType && item.jobType !== filters.jobType) {
        return false;
      }
      if (filters.feeType === "free" && !item.isFreeApplication) return false;
      if (filters.feeType === "paid" && item.isFreeApplication) return false;
      if (filters.sector && item.sector !== filters.sector) return false;

      if (filters.deadlineWindow) {
        const days = daysUntilDeadlineIst(item.applicationDeadline);
        if (filters.deadlineWindow === "today" && (days === null || days !== 0)) return false;
        if (filters.deadlineWindow === "7days" && (days === null || days < 0 || days > 7)) return false;
        if (filters.deadlineWindow === "30days" && (days === null || days < 0 || days > 30)) return false;
        if (filters.deadlineWindow === "open" && days !== null && days < 0) return false;
      }

      return true;
    })
    .map((item) => ({
      item,
      score: scoreRecord(item, effectiveQuery || rawQuery, expandedTerms),
    }))
    .filter((entry) => (!effectiveQuery && !rawQuery ? true : entry.score >= 3))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.item.lastVerifiedAt.localeCompare(a.item.lastVerifiedAt);
    })
    .map((entry) => entry.item);

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const items = filtered.slice(start, start + limit);

  // Useful alternatives when no results found
  const alternatives =
    items.length === 0
      ? baseEligible
          .slice()
          .sort((a, b) => b.viewsCount - a.viewsCount)
          .slice(0, 4)
      : [];

  return {
    items,
    total,
    page,
    limit,
    totalPages,
    correctedQuery,
    expandedTerms: expandedTerms.slice(0, 10),
    alternatives,
  };
}

export function getAutocompleteSuggestions(
  records: OpportunityRecord[],
  query: string,
  limit = 6
): Array<{ label: string; slug?: string; category?: string }> {
  const q = normalizeQueryText(query);
  if (q.length < 2) return [];
  const terms = expandSearchTerms(q);

  const suggestions: Array<{ label: string; slug?: string; category?: string; score: number }> = [];
  for (const r of records) {
    if (r.verificationStatus !== "verified") continue;
    const text = `${r.title} ${r.titleHi ?? ""} ${r.organization} ${r.tags.join(" ")}`.toLowerCase();
    let score = 0;
    if (r.title.toLowerCase().includes(q)) score += 10;
    for (const t of terms) {
      if (text.includes(t)) score += 2;
    }
    if (score > 0) {
      suggestions.push({
        label: r.title.replace(/^\[SAMPLE\]\s*/i, ""),
        slug: r.slug,
        category: r.category,
        score,
      });
    }
  }

  return suggestions
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ label, slug, category }) => ({ label, slug, category }));
}
