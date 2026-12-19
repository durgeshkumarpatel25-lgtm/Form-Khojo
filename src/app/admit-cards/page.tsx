import React from "react";
import { CategoryListingView } from "@/components/opportunities/CategoryListingView";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Admit Cards (एडमिट कार्ड)",
  description:
    "Verified official admit card and hall ticket releases linked directly to recruitment boards.",
  path: "/admit-cards",
});

export default function AdmitCardsPage() {
  return (
    <CategoryListingView
      category="admit-cards"
      titleEn="Admit Cards"
      titleHi="एडमिट कार्ड"
      description="Only officially verified admit card releases are published here — never based on estimated dates."
      path="/admit-cards"
    />
  );
}
