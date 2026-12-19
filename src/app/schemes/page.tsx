import React from "react";
import { CategoryListingView } from "@/components/opportunities/CategoryListingView";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Government Schemes (सरकारी योजनाएँ)",
  description:
    "Simple guides to Central and State welfare schemes for farmers, women, students, workers, and senior citizens with official portal links.",
  path: "/schemes",
});

export default function SchemesPage() {
  return (
    <CategoryListingView
      category="schemes"
      titleEn="Government Schemes"
      titleHi="सरकारी योजनाएँ"
      description="Understand citizen welfare schemes, required documents, and verified official application portals in simple Hindi and English."
      path="/schemes"
    />
  );
}
