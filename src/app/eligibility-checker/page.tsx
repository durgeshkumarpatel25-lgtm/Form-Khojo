import React from "react";
import { EligibilityCheckerClient } from "@/components/eligibility/EligibilityCheckerClient";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "AI Eligibility Checker (पात्रता जाँच)",
  description:
    "Check your eligibility for Indian government jobs, schemes, and scholarships using verified rule-based logic without sharing Aadhaar or bank details.",
  path: "/eligibility-checker",
});

export default function EligibilityCheckerPage() {
  return <EligibilityCheckerClient />;
}
