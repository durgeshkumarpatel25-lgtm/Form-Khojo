export type OpportunityCategory =
  | "government-jobs"
  | "private-jobs"
  | "schemes"
  | "scholarships"
  | "admissions"
  | "admit-cards"
  | "results"
  | "answer-keys";

export type SectorType = "government" | "private";
export type JobType = "full-time" | "contract" | "apprentice" | "scheme" | "scholarship" | "admission";
export type VerificationStatus = "verified" | "pending_review" | "rejected" | "archived";
export type FeeFilterType = "free" | "paid";

export type RecruitmentStage =
  | "Notification Released"
  | "Application Open"
  | "Application Closed"
  | "Deadline Extended"
  | "Correction Window"
  | "Exam Date Announced"
  | "Admit Card Released"
  | "Answer Key Released"
  | "Result Declared"
  | "Merit List Released"
  | "Cancelled"
  | "Archived";

export interface RecruitmentLifecycleEvent {
  id: string;
  stage: RecruitmentStage;
  eventDate: string; // ISO string or YYYY-MM-DD in Asia/Kolkata
  summary: string;
  summaryHi?: string;
  officialUrl: string;
  verifiedAt: string;
  isVerifiedOfficialEvent: boolean;
}

export interface OpportunityRecord {
  id: string;
  slug: string;
  canonicalKey: string;
  recruitmentId?: string;
  title: string;
  titleHi?: string;
  organization: string;
  organizationHi?: string;
  category: OpportunityCategory;
  sector: SectorType;
  jobType: JobType;
  advtNumber: string;
  shortSummary: string;
  shortSummaryHi?: string;
  state: string;
  district?: string;
  qualifications: string[];
  minAge?: number;
  maxAge?: number;
  ageRelaxationNote?: string;
  ageRelaxationNoteHi?: string;
  eligibleCategories: string[];
  eligibleGender: "all" | "female" | "male" | "other";
  salaryOrBenefit: string;
  salaryOrBenefitHi?: string;
  salaryNumericMonthly?: number;
  totalVacancies?: number;
  applicationFeeSummary: string;
  applicationFeeSummaryHi?: string;
  isFreeApplication: boolean;
  importantDates: Array<{ label: string; labelHi?: string; date: string }>;
  applicationStartDate?: string;
  applicationDeadline?: string; // ISO date YYYY-MM-DD (interpreted 23:59:59 IST)
  selectionProcess: string[];
  selectionProcessHi?: string[];
  requiredDocuments: string[];
  requiredDocumentsHi?: string[];
  howToApplySteps: string[];
  howToApplyStepsHi?: string[];
  officialNotificationPdfUrl?: string;
  officialWebsiteUrl: string;
  officialApplyUrl: string;
  lastVerifiedAt: string;
  verificationStatus: VerificationStatus;
  currentStage: RecruitmentStage;
  lifecycleEvents: RecruitmentLifecycleEvent[];
  sourceId: string;
  contentHash: string;
  isSampleData: boolean;
  isSponsored?: boolean;
  sponsorLabel?: string;
  tags: string[];
  viewsCount: number;
}

export interface SearchFilters {
  query?: string;
  category?: OpportunityCategory | "all";
  state?: string;
  district?: string;
  qualification?: string;
  age?: number;
  casteCategory?: string;
  gender?: string;
  minSalary?: number;
  jobType?: JobType | "";
  feeType?: FeeFilterType | "";
  deadlineWindow?: "today" | "7days" | "30days" | "open" | "";
  sector?: SectorType | "";
  includeExpired?: boolean;
  page?: number;
  limit?: number;
}

export interface SearchResult {
  items: OpportunityRecord[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  correctedQuery?: string;
  expandedTerms: string[];
  alternatives: OpportunityRecord[];
}

export type EligibilityStatus =
  | "POTENTIALLY_ELIGIBLE"
  | "NOT_ELIGIBLE"
  | "MORE_INFO_REQUIRED";

export interface EligibilityInput {
  dateOfBirth?: string;
  state?: string;
  district?: string;
  education?: string;
  occupation?: string;
  annualIncomeRange?: string;
  category?: string;
  gender?: string;
  isFarmer?: boolean;
  isStudent?: boolean;
  hasDisability?: boolean;
  naturalLanguageQuery?: string;
}

export interface EligibilityRuleEvaluation {
  ruleId: string;
  ruleVersion: string;
  opportunitySlug?: string;
  title: string;
  titleHi: string;
  status: EligibilityStatus;
  reasons: string[];
  reasonsHi: string[];
  missingFields: string[];
  officialSourceUrl: string;
  lastVerifiedDate: string;
}

export type UserApplicationStatus =
  | "interested"
  | "applied_by_user"
  | "admit_card_downloaded"
  | "exam_appeared"
  | "completed";

export interface TrackedOpportunity {
  opportunityId: string;
  slug: string;
  title: string;
  userEnteredStatus: UserApplicationStatus;
  officialStage: RecruitmentStage;
  reminderDate?: string;
  notes?: string;
  updatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: "citizen" | "reviewer" | "admin";
  state?: string;
  preferredLanguage: string;
  savedIds: string[];
  tracked: TrackedOpportunity[];
  createdAt: string;
}

export interface IngestionSource {
  id: string;
  name: string;
  priority: 1 | 2 | 3 | 4 | 5 | 6;
  kind: "official_api" | "rss" | "open_dataset" | "permitted_webpage" | "employer_feed" | "manual";
  category: OpportunityCategory;
  endpointUrl: string;
  scheduleCron: string;
  enabled: boolean;
  permissionVerified: boolean;
  permissionNotes: string;
  consecutiveFailures: number;
  lastStatus: "healthy" | "degraded" | "disabled" | "never_run";
  lastRunAt?: string;
  lastSuccessAt?: string;
  lastEtag?: string;
  lastModified?: string;
  lastContentHash?: string;
  lastError?: string;
}

export interface AutomationJobLog {
  id: string;
  sourceId: string;
  sourceName: string;
  startedAt: string;
  finishedAt: string;
  status: "success" | "skipped_not_modified" | "failed" | "locked";
  fetchedCount: number;
  newCount: number;
  updatedCount: number;
  duplicateCount: number;
  aiTokensUsed: number;
  errorMessage?: string;
  parserSuggestion?: string;
}

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface FeedbackSubmission {
  id: string;
  type: "incorrect_info" | "grievance" | "contact" | "general";
  name: string;
  email?: string;
  relatedUrl?: string;
  message: string;
  status: "open" | "reviewed" | "resolved";
  createdAt: string;
}
