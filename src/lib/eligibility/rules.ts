import type {
  EligibilityInput,
  EligibilityRuleEvaluation,
  EligibilityStatus,
} from "@/lib/types";
import { calculateExactAge } from "@/lib/utils/date";

export const RULE_ENGINE_VERSION = "2026.1.0";

interface EligibilityRuleDefinition {
  ruleId: string;
  opportunitySlug?: string;
  title: string;
  titleHi: string;
  officialSourceUrl: string;
  lastVerifiedDate: string;
  evaluate: (input: EligibilityInput, ageYears: number | null) => {
    status: EligibilityStatus;
    reasons: string[];
    reasonsHi: string[];
    missingFields: string[];
  };
}

const EDUCATION_RANK: Record<string, number> = {
  "Below 8th": 1,
  "8th Pass": 2,
  "10th Pass": 3,
  "12th Pass": 4,
  ITI: 4,
  Diploma: 5,
  Graduate: 6,
  "Post Graduate": 7,
  MCA: 7,
};

function getEducationRank(edu?: string): number | null {
  if (!edu) return null;
  return EDUCATION_RANK[edu] ?? null;
}

function getAgeRelaxationYears(category?: string, hasDisability?: boolean): number {
  let relax = 0;
  if (category === "OBC") relax = Math.max(relax, 3);
  if (category === "SC" || category === "ST") relax = Math.max(relax, 5);
  if (hasDisability) relax = Math.max(relax, 10);
  return relax;
}

export const VERSIONED_ELIGIBILITY_RULES: EligibilityRuleDefinition[] = [
  {
    ruleId: "RULE-SSC-CGL-2026-V1",
    opportunitySlug: "ssc-cgl-2026",
    title: "SSC CGL Graduate Central Recruitment",
    titleHi: "SSC CGL स्नातक केंद्रीय भर्ती",
    officialSourceUrl: "https://ssc.gov.in",
    lastVerifiedDate: "2026-12-19",
    evaluate: (input, ageYears) => {
      const missing: string[] = [];
      const reasons: string[] = [];
      const reasonsHi: string[] = [];
      let notEligible = false;

      if (ageYears === null) {
        missing.push("Date of Birth");
      } else {
        const relax = getAgeRelaxationYears(input.category, input.hasDisability);
        const effectiveMax = 32 + relax;
        if (ageYears < 18) {
          notEligible = true;
          reasons.push(`Minimum age is 18 years (your age: ${ageYears}).`);
          reasonsHi.push(`न्यूनतम आयु 18 वर्ष है (आपकी आयु: ${ageYears} वर्ष)।`);
        } else if (ageYears > effectiveMax) {
          notEligible = true;
          reasons.push(
            `Exceeds upper age limit of 32 + ${relax} yrs relaxation (${effectiveMax} yrs).`
          );
          reasonsHi.push(
            `अधिकतम आयु सीमा 32 + ${relax} वर्ष छूट (${effectiveMax} वर्ष) से अधिक है।`
          );
        } else {
          reasons.push(`Age ${ageYears} falls within 18–${effectiveMax} years limit.`);
          reasonsHi.push(`आपकी आयु ${ageYears} वर्ष (18–${effectiveMax} सीमा) के भीतर है।`);
        }
      }

      const rank = getEducationRank(input.education);
      if (rank === null) {
        missing.push("Education Qualification");
      } else if (rank < 6) {
        notEligible = true;
        reasons.push("Requires at least a Graduate (Bachelor) degree.");
        reasonsHi.push("न्यूनतम स्नातक (Graduate) डिग्री आवश्यक है।");
      } else {
        reasons.push("Education requirement (Graduate or above) satisfied.");
        reasonsHi.push("शैक्षणिक योग्यता (स्नातक या अधिक) पूरी होती है।");
      }

      if (notEligible) {
        return { status: "NOT_ELIGIBLE", reasons, reasonsHi, missingFields: missing };
      }
      if (missing.length > 0) {
        return { status: "MORE_INFO_REQUIRED", reasons, reasonsHi, missingFields: missing };
      }
      return { status: "POTENTIALLY_ELIGIBLE", reasons, reasonsHi, missingFields: [] };
    },
  },
  {
    ruleId: "RULE-12TH-CLERICAL-2026-V1",
    opportunitySlug: "12th-pass-postal-assistant-sample-2026",
    title: "12th Pass LDC & Clerical Recruitment",
    titleHi: "12वीं पास LDC एवं लिपिक भर्ती",
    officialSourceUrl: "https://ssc.gov.in",
    lastVerifiedDate: "2026-12-19",
    evaluate: (input, ageYears) => {
      const missing: string[] = [];
      const reasons: string[] = [];
      const reasonsHi: string[] = [];
      let notEligible = false;

      if (ageYears === null) {
        missing.push("Date of Birth");
      } else {
        const relax = getAgeRelaxationYears(input.category, input.hasDisability);
        const effectiveMax = 27 + relax;
        if (ageYears < 18 || ageYears > effectiveMax) {
          notEligible = true;
          reasons.push(`Age must be between 18 and ${effectiveMax} years.`);
          reasonsHi.push(`आयु 18 से ${effectiveMax} वर्ष के बीच होनी चाहिए।`);
        } else {
          reasons.push(`Age ${ageYears} meets 18–${effectiveMax} years rule.`);
          reasonsHi.push(`आयु ${ageYears} वर्ष पात्र सीमा के भीतर है।`);
        }
      }

      const rank = getEducationRank(input.education);
      if (rank === null) {
        missing.push("Education Qualification");
      } else if (rank < 4) {
        notEligible = true;
        reasons.push("Minimum 12th Pass (Higher Secondary) required.");
        reasonsHi.push("न्यूनतम 12वीं पास योग्यता आवश्यक है।");
      } else {
        reasons.push("12th Pass or higher qualification met.");
        reasonsHi.push("12वीं पास या उच्च योग्यता पूरी होती है।");
      }

      if (notEligible) return { status: "NOT_ELIGIBLE", reasons, reasonsHi, missingFields: missing };
      if (missing.length > 0) return { status: "MORE_INFO_REQUIRED", reasons, reasonsHi, missingFields: missing };
      return { status: "POTENTIALLY_ELIGIBLE", reasons, reasonsHi, missingFields: [] };
    },
  },
  {
    ruleId: "RULE-MAHILA-WELFARE-CG-V1",
    opportunitySlug: "mahila-samman-swarozgar-yojana-sample",
    title: "Mahila Swarozgar & Women Welfare Scheme (Chhattisgarh)",
    titleHi: "महिला स्वरोज़गार एवं कल्याण योजना (छत्तीसगढ़)",
    officialSourceUrl: "https://www.myscheme.gov.in",
    lastVerifiedDate: "2026-12-19",
    evaluate: (input, ageYears) => {
      const missing: string[] = [];
      const reasons: string[] = [];
      const reasonsHi: string[] = [];
      let notEligible = false;

      if (!input.gender) {
        missing.push("Gender");
      } else if (input.gender.toLowerCase() !== "female") {
        notEligible = true;
        reasons.push("This women-focused scheme requires female applicant.");
        reasonsHi.push("यह योजना केवल महिला आवेदकों के लिए है।");
      } else {
        reasons.push("Female applicant criteria matched.");
        reasonsHi.push("महिला आवेदक पात्रता पूरी होती है।");
      }

      if (!input.state) {
        missing.push("State");
      } else if (input.state.toLowerCase() !== "chhattisgarh") {
        notEligible = true;
        reasons.push("Listed rule applies to Chhattisgarh state residents.");
        reasonsHi.push("यह राज्य योजना छत्तीसगढ़ के निवासियों के लिए है।");
      } else {
        reasons.push("Chhattisgarh state residency matched.");
        reasonsHi.push("छत्तीसगढ़ राज्य निवास शर्त पूरी होती है।");
      }

      if (ageYears === null) {
        missing.push("Date of Birth");
      } else if (ageYears < 21 || ageYears > 60) {
        notEligible = true;
        reasons.push("Age must be between 21 and 60 years.");
        reasonsHi.push("आयु 21 से 60 वर्ष के बीच होनी चाहिए।");
      } else {
        reasons.push(`Age ${ageYears} is within 21–60 years.`);
        reasonsHi.push(`आयु ${ageYears} वर्ष (21–60) के भीतर है।`);
      }

      if (notEligible) return { status: "NOT_ELIGIBLE", reasons, reasonsHi, missingFields: missing };
      if (missing.length > 0) return { status: "MORE_INFO_REQUIRED", reasons, reasonsHi, missingFields: missing };
      return { status: "POTENTIALLY_ELIGIBLE", reasons, reasonsHi, missingFields: [] };
    },
  },
  {
    ruleId: "RULE-PM-KISAN-V1",
    opportunitySlug: "pm-kisan-samman-nidhi-status-check-sample",
    title: "PM-KISAN Samman Nidhi Yojana",
    titleHi: "पीएम किसान सम्मान निधि योजना",
    officialSourceUrl: "https://pmkisan.gov.in",
    lastVerifiedDate: "2026-12-19",
    evaluate: (input, ageYears) => {
      const missing: string[] = [];
      const reasons: string[] = [];
      const reasonsHi: string[] = [];
      let notEligible = false;

      if (input.isFarmer === undefined && input.occupation !== "Farmer") {
        missing.push("Occupation / Farmer Landholding Confirmation");
      } else if (input.isFarmer === false && input.occupation !== "Farmer") {
        notEligible = true;
        reasons.push("Requires cultivable landholding farmer family status.");
        reasonsHi.push("कृषि भूमि धारक किसान परिवार होना आवश्यक है।");
      } else {
        reasons.push("Farmer occupation criteria indicated.");
        reasonsHi.push("किसान श्रेणी शर्त पूरी होती है।");
      }

      if (ageYears !== null && ageYears < 18) {
        notEligible = true;
        reasons.push("Applicant must be an adult (18+ years).");
        reasonsHi.push("आवेदक की आयु 18 वर्ष या अधिक होनी चाहिए।");
      }

      if (notEligible) return { status: "NOT_ELIGIBLE", reasons, reasonsHi, missingFields: missing };
      if (missing.length > 0) return { status: "MORE_INFO_REQUIRED", reasons, reasonsHi, missingFields: missing };
      return { status: "POTENTIALLY_ELIGIBLE", reasons, reasonsHi, missingFields: [] };
    },
  },
  {
    ruleId: "RULE-NSP-MCA-SCHOLARSHIP-V1",
    opportunitySlug: "post-matric-mca-scholarship-nsp-sample-2026",
    title: "Post-Matric Technical Scholarship (MCA / PG)",
    titleHi: "पोस्ट-मैट्रिक तकनीकी छात्रवृत्ति (MCA / PG)",
    officialSourceUrl: "https://scholarships.gov.in",
    lastVerifiedDate: "2026-12-19",
    evaluate: (input) => {
      const missing: string[] = [];
      const reasons: string[] = [];
      const reasonsHi: string[] = [];
      let notEligible = false;

      const rank = getEducationRank(input.education);
      if (rank === null) {
        missing.push("Education Qualification");
      } else if (rank < 6) {
        notEligible = true;
        reasons.push("Requires Graduation / enrollment in PG / MCA course.");
        reasonsHi.push("स्नातक उत्तीर्ण या PG / MCA पाठ्यक्रम में नामांकन आवश्यक है।");
      } else {
        reasons.push("Graduate/PG educational eligibility matched.");
        reasonsHi.push("स्नातक/PG शैक्षणिक पात्रता पूरी होती है।");
      }

      if (!input.annualIncomeRange) {
        missing.push("Annual Family Income Range");
      } else if (input.annualIncomeRange === "Above 8 Lakh") {
        notEligible = true;
        reasons.push("Annual family income exceeds typical Post-Matric ceiling.");
        reasonsHi.push("वार्षिक पारिवारिक आय पोस्ट-मैट्रिक सीमा से अधिक है।");
      } else {
        reasons.push(`Income bracket (${input.annualIncomeRange}) within typical NSP limit.`);
        reasonsHi.push(`आय वर्ग (${input.annualIncomeRange}) सामान्य सीमा के भीतर है।`);
      }

      if (notEligible) return { status: "NOT_ELIGIBLE", reasons, reasonsHi, missingFields: missing };
      if (missing.length > 0) return { status: "MORE_INFO_REQUIRED", reasons, reasonsHi, missingFields: missing };
      return { status: "POTENTIALLY_ELIGIBLE", reasons, reasonsHi, missingFields: [] };
    },
  },
];

export function evaluateEligibilityRules(input: EligibilityInput): EligibilityRuleEvaluation[] {
  const age = input.dateOfBirth ? calculateExactAge(input.dateOfBirth)?.years ?? null : null;

  return VERSIONED_ELIGIBILITY_RULES.map((rule) => {
    const res = rule.evaluate(input, age);
    return {
      ruleId: rule.ruleId,
      ruleVersion: RULE_ENGINE_VERSION,
      opportunitySlug: rule.opportunitySlug,
      title: rule.title,
      titleHi: rule.titleHi,
      status: res.status,
      reasons: res.reasons,
      reasonsHi: res.reasonsHi,
      missingFields: res.missingFields,
      officialSourceUrl: rule.officialSourceUrl,
      lastVerifiedDate: rule.lastVerifiedDate,
    };
  });
}
