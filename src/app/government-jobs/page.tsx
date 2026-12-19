import React from "react";
import { CategoryListingView } from "@/components/opportunities/CategoryListingView";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Government Jobs (सरकारी नौकरी)",
  description:
    "Discover verified Central and State Government job notifications, eligibility, important dates, and official apply links.",
  path: "/government-jobs",
});

export default function GovernmentJobsPage() {
  return (
    <CategoryListingView
      category="government-jobs"
      titleEn="Government Jobs"
      titleHi="सरकारी नौकरी"
      description="Central and State government recruitments with clear qualification, age limit, documents checklist, and direct official links."
      path="/government-jobs"
    />
  );
}
