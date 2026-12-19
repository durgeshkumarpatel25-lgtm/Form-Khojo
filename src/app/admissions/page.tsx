import React from "react";
import { CategoryListingView } from "@/components/opportunities/CategoryListingView";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Admissions (प्रवेश एवं काउंसलिंग)",
  description:
    "University, college, ITI, polytechnic, and school admission schedules, eligibility, and official counseling links.",
  path: "/admissions",
});

export default function AdmissionsPage() {
  return (
    <CategoryListingView
      category="admissions"
      titleEn="Admissions"
      titleHi="प्रवेश"
      description="Track verified university, college, and skill institute admission dates and required documents."
      path="/admissions"
    />
  );
}
