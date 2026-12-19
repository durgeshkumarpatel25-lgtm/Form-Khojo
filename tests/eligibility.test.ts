import { describe, expect, it } from "vitest";
import { detectSensitiveCitizenInput } from "@/lib/eligibility/pii-guard";
import { evaluateEligibilityRules } from "@/lib/eligibility/rules";

describe("Eligibility Engine & Privacy Guard", () => {
  it("blocks Aadhaar-like 12-digit numbers and OTP/bank keywords", () => {
    expect(detectSensitiveCitizenInput("My Aadhaar is 1234 5678 9012").blocked).toBe(true);
    expect(detectSensitiveCitizenInput("Share OTP 445566").blocked).toBe(true);
    expect(detectSensitiveCitizenInput("22 year old graduate from Raipur").blocked).toBe(false);
  });

  it("returns POTENTIALLY_ELIGIBLE for matching SSC CGL graduate profile", () => {
    const evals = evaluateEligibilityRules({
      dateOfBirth: "2002-01-15",
      education: "Graduate",
      category: "OBC",
    });
    const ssc = evals.find((e) => e.ruleId === "RULE-SSC-CGL-2026-V1");
    expect(ssc?.status).toBe("POTENTIALLY_ELIGIBLE");
  });

  it("returns NOT_ELIGIBLE when education requirement is not met", () => {
    const evals = evaluateEligibilityRules({
      dateOfBirth: "2002-01-15",
      education: "10th Pass",
    });
    const ssc = evals.find((e) => e.ruleId === "RULE-SSC-CGL-2026-V1");
    expect(ssc?.status).toBe("NOT_ELIGIBLE");
  });

  it("returns MORE_INFO_REQUIRED when optional fields are skipped", () => {
    const evals = evaluateEligibilityRules({});
    const pmKisan = evals.find((e) => e.ruleId === "RULE-PM-KISAN-V1");
    expect(pmKisan?.status).toBe("MORE_INFO_REQUIRED");
    expect(pmKisan?.missingFields.length).toBeGreaterThan(0);
  });
});
