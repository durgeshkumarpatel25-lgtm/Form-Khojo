export type LaunchLocale = "hi" | "en";

export interface LanguagePackMeta {
  code: string;
  nativeName: string;
  englishName: string;
  status: "active" | "architecture_ready";
  speechLocale: string;
  fallback: LaunchLocale;
}

export const SUPPORTED_LANGUAGES: LanguagePackMeta[] = [
  { code: "en", nativeName: "English", englishName: "English", status: "active", speechLocale: "en-IN", fallback: "en" },
  { code: "hi", nativeName: "हिन्दी (Hindi)", englishName: "Hindi", status: "active", speechLocale: "hi-IN", fallback: "hi" },
  { code: "hne", nativeName: "छत्तीसगढ़ी", englishName: "Chhattisgarhi", status: "architecture_ready", speechLocale: "hi-IN", fallback: "hi" },
  { code: "bn", nativeName: "বাংলা", englishName: "Bengali", status: "architecture_ready", speechLocale: "bn-IN", fallback: "en" },
  { code: "ta", nativeName: "தமிழ்", englishName: "Tamil", status: "architecture_ready", speechLocale: "ta-IN", fallback: "en" },
  { code: "te", nativeName: "తెలుగు", englishName: "Telugu", status: "architecture_ready", speechLocale: "te-IN", fallback: "en" },
  { code: "mr", nativeName: "मराठी", englishName: "Marathi", status: "architecture_ready", speechLocale: "mr-IN", fallback: "hi" },
  { code: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati", status: "architecture_ready", speechLocale: "gu-IN", fallback: "en" },
  { code: "kn", nativeName: "ಕನ್ನಡ", englishName: "Kannada", status: "architecture_ready", speechLocale: "kn-IN", fallback: "en" },
  { code: "pa", nativeName: "ਪੰਜਾਬੀ", englishName: "Punjabi", status: "architecture_ready", speechLocale: "pa-IN", fallback: "hi" },
];

export interface Dictionary {
  brandName: string;
  tagline: string;
  disclaimerHi: string;
  disclaimerEn: string;
  sampleDataBanner: string;
  nav: {
    home: string;
    search: string;
    tools: string;
    eligibility: string;
    saved: string;
    notifications: string;
    dashboard: string;
    admin: string;
  };
  hero: {
    headingHi: string;
    headingEn: string;
    subtext: string;
    searchPlaceholder: string;
    searchButton: string;
    voiceStart: string;
    voiceListening: string;
    voiceUnavailable: string;
    exampleLabel: string;
  };
  categories: {
    governmentJobs: string;
    privateJobs: string;
    schemes: string;
    scholarships: string;
    admissions: string;
    admitCards: string;
    results: string;
    answerKeys: string;
    freeTools: string;
    eligibilityChecker: string;
  };
  sections: {
    browseCategories: string;
    latestUpdates: string;
    closingSoon: string;
    recentAdmitCards: string;
    latestResults: string;
    popularSchemes: string;
    nearYou: string;
    viewAll: string;
  };
  detail: {
    checkEligibility: string;
    viewDocuments: string;
    applyNow: string;
    officialNotification: string;
    save: string;
    saved: string;
    shareWhatsapp: string;
    setReminder: string;
    externalWarningTitle: string;
    externalWarningBody: string;
    continueOfficial: string;
    cancel: string;
    lastVerified: string;
    importantDates: string;
    requiredDocuments: string;
    howToApply: string;
    selectionProcess: string;
    recruitmentTimeline: string;
  };
  footer: {
    about: string;
    contact: string;
    privacy: string;
    terms: string;
    disclaimer: string;
    reportIncorrect: string;
    grievance: string;
    copyright: string;
  };
}
