import React from "react";
import { CategoryListingView } from "@/components/opportunities/CategoryListingView";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Exam Results (परीक्षा परिणाम)",
  description:
    "Verified exam results and merit list announcements with official commission PDF links.",
  path: "/results",
});

export default function ResultsPage() {
  return (
    <CategoryListingView
      category="results"
      titleEn="Results"
      titleHi="परीक्षा परिणाम"
      description="Check verified exam results and merit lists connected to permanent recruitment records."
      path="/results"
    />
  );
}
