import React from "react";
import { CategoryListingView } from "@/components/opportunities/CategoryListingView";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Private Jobs (प्राइवेट नौकरी)",
  description:
    "Verified private sector openings from authorized employer career boards across India including Noida, Bengaluru, Pune, and Delhi NCR.",
  path: "/private-jobs",
});

export default function PrivateJobsPage() {
  return (
    <CategoryListingView
      category="private-jobs"
      titleEn="Private Jobs"
      titleHi="प्राइवेट नौकरी"
      description="Authorized employer job openings. FormKhojo never promotes paid interview scams — apply directly on official company portals."
      path="/private-jobs"
    />
  );
}
