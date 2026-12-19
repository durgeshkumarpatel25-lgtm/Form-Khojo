import { z } from "zod";

export const opportunityCategorySchema = z.enum([
  "government-jobs",
  "private-jobs",
  "schemes",
  "scholarships",
  "admissions",
  "admit-cards",
  "results",
  "answer-keys",
]);

export const recruitmentStageSchema = z.enum([
  "Notification Released",
  "Application Open",
  "Application Closed",
  "Deadline Extended",
  "Correction Window",
  "Exam Date Announced",
  "Admit Card Released",
  "Answer Key Released",
  "Result Declared",
  "Merit List Released",
  "Cancelled",
  "Archived",
]);

export const opportunityRecordSchema = z.object({
  id: z.string().min(2).max(100),
  slug: z.string().regex(/^[a-z0-9-]+$/).min(3).max(160),
  canonicalKey: z.string().min(3).max(200),
  recruitmentId: z.string().max(100).optional(),
  title: z.string().min(5).max(240),
  titleHi: z.string().max(240).optional(),
  organization: z.string().min(2).max(160),
  organizationHi: z.string().max(160).optional(),
  category: opportunityCategorySchema,
  sector: z.enum(["government", "private"]),
  jobType: z.enum(["full-time", "contract", "apprentice", "scheme", "scholarship", "admission"]),
  advtNumber: z.string().min(1).max(120),
  shortSummary: z.string().min(10).max(600),
  shortSummaryHi: z.string().max(600).optional(),
  state: z.string().min(2).max(80),
  district: z.string().max(80).optional(),
  qualifications: z.array(z.string().min(1)).min(1),
  minAge: z.number().int().min(14).max(80).optional(),
  maxAge: z.number().int().min(14).max(100).optional(),
  ageRelaxationNote: z.string().max(400).optional(),
  ageRelaxationNoteHi: z.string().max(400).optional(),
  eligibleCategories: z.array(z.string()).default(["All"]),
  eligibleGender: z.enum(["all", "female", "male", "other"]).default("all"),
  salaryOrBenefit: z.string().min(2).max(240),
  salaryOrBenefitHi: z.string().max(240).optional(),
  salaryNumericMonthly: z.number().nonnegative().optional(),
  totalVacancies: z.number().int().nonnegative().optional(),
  applicationFeeSummary: z.string().min(2).max(240),
  applicationFeeSummaryHi: z.string().max(240).optional(),
  isFreeApplication: z.boolean(),
  importantDates: z.array(
    z.object({
      label: z.string().min(2),
      labelHi: z.string().optional(),
      date: z.string().min(4),
    })
  ),
  applicationStartDate: z.string().optional(),
  applicationDeadline: z.string().optional(),
  selectionProcess: z.array(z.string().min(2)),
  selectionProcessHi: z.array(z.string()).optional(),
  requiredDocuments: z.array(z.string().min(2)),
  requiredDocumentsHi: z.array(z.string()).optional(),
  howToApplySteps: z.array(z.string().min(2)),
  howToApplyStepsHi: z.array(z.string()).optional(),
  officialNotificationPdfUrl: z.string().url().optional(),
  officialWebsiteUrl: z.string().url(),
  officialApplyUrl: z.string().url(),
  lastVerifiedAt: z.string().min(8),
  verificationStatus: z.enum(["verified", "pending_review", "rejected", "archived"]),
  currentStage: recruitmentStageSchema,
  lifecycleEvents: z.array(
    z.object({
      id: z.string(),
      stage: recruitmentStageSchema,
      eventDate: z.string(),
      summary: z.string(),
      summaryHi: z.string().optional(),
      officialUrl: z.string().url(),
      verifiedAt: z.string(),
      isVerifiedOfficialEvent: z.boolean(),
    })
  ),
  sourceId: z.string().min(2),
  contentHash: z.string().min(8),
  isSampleData: z.boolean(),
  isSponsored: z.boolean().optional(),
  sponsorLabel: z.string().optional(),
  tags: z.array(z.string()).default([]),
  viewsCount: z.number().int().nonnegative().default(0),
});

export const eligibilityInputSchema = z.object({
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format")
    .optional()
    .or(z.literal("")),
  state: z.string().max(80).optional(),
  district: z.string().max(80).optional(),
  education: z.string().max(80).optional(),
  occupation: z.string().max(80).optional(),
  annualIncomeRange: z.string().max(80).optional(),
  category: z.string().max(40).optional(),
  gender: z.string().max(20).optional(),
  isFarmer: z.boolean().optional(),
  isStudent: z.boolean().optional(),
  hasDisability: z.boolean().optional(),
  naturalLanguageQuery: z.string().max(500).optional(),
});

export const feedbackSchema = z.object({
  type: z.enum(["incorrect_info", "grievance", "contact", "general"]),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().optional().or(z.literal("")),
  relatedUrl: z.string().trim().max(300).optional(),
  message: z.string().trim().min(10).max(2000),
});

export const authRegisterSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
  state: z.string().max(80).optional(),
  preferredLanguage: z.string().max(10).default("hi"),
});

export const authLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(128),
});

export const adminActionSchema = z.object({
  action: z.enum([
    "approve",
    "reject",
    "publish",
    "archive",
    "restore",
    "reprocess",
    "disable_source",
    "enable_source",
    "run_automation",
    "edit",
  ]),
  targetId: z.string().min(1).max(120),
  updates: z
    .object({
      title: z.string().min(5).max(240).optional(),
      applicationDeadline: z.string().optional(),
      currentStage: recruitmentStageSchema.optional(),
      officialApplyUrl: z.string().url().optional(),
    })
    .optional(),
  reason: z.string().max(500).optional(),
});
