import { describe, expect, it } from "vitest";
import { SAMPLE_OPPORTUNITIES } from "@/data/sample-opportunities";
import { hashPassword, signSessionToken, verifyPassword, verifySessionToken } from "@/lib/auth/session";
import { validateSafeExternalUrl } from "@/lib/security/ssrf";
import { buildOpportunityJsonLd } from "@/lib/seo/jsonld";
import { calculateExactAge, isDeadlineExpiredIst } from "@/lib/utils/date";

describe("Date Utils, Security & SEO", () => {
  it("calculates exact age accurately", () => {
    const age = calculateExactAge("2000-05-10", "2026-12-19");
    expect(age).toEqual({ years: 26, months: 7, days: 9 });
  });

  it("detects expired vs active deadlines in Asia/Kolkata", () => {
    const refDate = new Date("2026-12-19T06:00:00Z"); // 11:30 IST on 2026-12-19
    expect(isDeadlineExpiredIst("2026-12-18", refDate)).toBe(true);
    expect(isDeadlineExpiredIst("2026-12-19", refDate)).toBe(false);
    expect(isDeadlineExpiredIst("2027-01-10", refDate)).toBe(false);
  });

  it("blocks SSRF private/internal/non-HTTPS URLs", () => {
    expect(() => validateSafeExternalUrl("http://ssc.gov.in")).toThrow();
    expect(() => validateSafeExternalUrl("https://127.0.0.1/admin")).toThrow();
    expect(() => validateSafeExternalUrl("https://169.254.169.254/latest")).toThrow();
    expect(validateSafeExternalUrl("https://ssc.gov.in").hostname).toBe("ssc.gov.in");
  });

  it("hashes passwords and verifies HMAC session tokens", async () => {
    const hash = await hashPassword("StrongPass#2026");
    expect(await verifyPassword("StrongPass#2026", hash)).toBe(true);
    expect(await verifyPassword("WrongPass", hash)).toBe(false);

    const token = await signSessionToken({
      userId: "u1",
      email: "user@formkhojo.in",
      name: "Test User",
      role: "citizen",
      exp: Date.now() + 60_000,
    });
    const decoded = await verifySessionToken(token);
    expect(decoded?.email).toBe("user@formkhojo.in");
  });

  it("removes JobPosting JSON-LD when job deadline is expired", () => {
    const sample = { ...SAMPLE_OPPORTUNITIES[0], applicationDeadline: "2020-01-01" };
    expect(buildOpportunityJsonLd(sample)).toBeNull();
  });
});
