import { describe, expect, it } from "vitest";
import { CITIZEN_BLOG_GUIDES } from "@/data/blogs";
import {
  getDistrictsForState,
  getStatePortalInfo,
  INDIA_STATE_DIRECTORY,
} from "@/data/india-states-districts";
import { SAMPLE_OPPORTUNITIES } from "@/data/sample-opportunities";

describe("All-India State, District, Upcoming & Blog Directory", () => {
  it("covers all 36 Indian States and Union Territories with official portals", () => {
    expect(INDIA_STATE_DIRECTORY.length).toBe(36);
    for (const entry of INDIA_STATE_DIRECTORY) {
      expect(entry.officialPortalUrl.startsWith("https://")).toBe(true);
      expect(entry.districts.length).toBeGreaterThan(0);
    }
  });

  it("includes all 33 districts of Chhattisgarh and resolves state portals", () => {
    const cgDistricts = getDistrictsForState("Chhattisgarh");
    expect(cgDistricts.length).toBe(33);
    expect(cgDistricts).toContain("Raipur");
    expect(cgDistricts).toContain("Bilaspur");
    expect(getStatePortalInfo("chhattisgarh")?.officialPortalUrl).toBe(
      "https://vyapamcg.cgstate.gov.in"
    );
  });

  it("provides original Citizen Guides & Blogs with unique slugs", () => {
    expect(CITIZEN_BLOG_GUIDES.length).toBeGreaterThanOrEqual(4);
    const slugs = new Set(CITIZEN_BLOG_GUIDES.map((b) => b.slug));
    expect(slugs.size).toBe(CITIZEN_BLOG_GUIDES.length);
  });

  it("includes official upcoming exam calendar listing without fabricated dates", () => {
    const upcoming = SAMPLE_OPPORTUNITIES.find(
      (o) => o.slug === "upcoming-central-state-exam-calendars-2026-2027"
    );
    expect(upcoming).toBeDefined();
    expect(upcoming?.isSampleData).toBe(false);
  });
});
