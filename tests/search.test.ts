import { describe, expect, it } from "vitest";
import { SAMPLE_OPPORTUNITIES } from "@/data/sample-opportunities";
import { getAutocompleteSuggestions, searchOpportunities } from "@/lib/search/engine";

describe("Universal Search Engine", () => {
  it("matches Hinglish and bilingual queries", () => {
    const res = searchOpportunities(SAMPLE_OPPORTUNITIES, { query: "mahila yojana" });
    expect(res.total).toBeGreaterThan(0);
    expect(res.items.some((i) => i.slug.includes("mahila"))).toBe(true);
  });

  it("handles common typing mistakes with fuzzy matching", () => {
    const res = searchOpportunities(SAMPLE_OPPORTUNITIES, { query: "scholership mca" });
    expect(res.correctedQuery).toContain("scholarship");
    expect(res.items.some((i) => i.category === "scholarships")).toBe(true);
  });

  it("filters by state, sector, and free application fee", () => {
    const res = searchOpportunities(SAMPLE_OPPORTUNITIES, {
      state: "Uttar Pradesh",
      sector: "private",
      feeType: "free",
    });
    expect(res.items.every((i) => i.sector === "private" && i.isFreeApplication)).toBe(true);
  });

  it("provides useful alternatives when no results match", () => {
    const res = searchOpportunities(SAMPLE_OPPORTUNITIES, {
      query: "nonexistentxyz12345",
    });
    expect(res.total).toBe(0);
    expect(res.alternatives.length).toBeGreaterThan(0);
  });

  it("returns autocomplete suggestions for partial query", () => {
    const suggestions = getAutocompleteSuggestions(SAMPLE_OPPORTUNITIES, "kisan");
    expect(suggestions.length).toBeGreaterThan(0);
  });
});
