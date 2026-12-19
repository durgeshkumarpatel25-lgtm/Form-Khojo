import React from "react";
import { CategoryListingView } from "@/components/opportunities/CategoryListingView";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Scholarships (छात्रवृत्ति)",
  description:
    "National Scholarship Portal (NSP) and state scholarship guides for school, UG, PG, MCA, and technical students.",
  path: "/scholarships",
});

export default function ScholarshipsPage() {
  return (
    <CategoryListingView
      category="scholarships"
      titleEn="Scholarships"
      titleHi="छात्रवृत्ति"
      description="Find post-matric, merit-cum-means, and higher education scholarships with income limits and institute verification steps."
      path="/scholarships"
    />
  );
}
