import React from "react";
import { CategoryListingView } from "@/components/opportunities/CategoryListingView";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Answer Keys (उत्तर कुंजी)",
  description:
    "Official model answer keys and objection window timelines for central and state examinations.",
  path: "/answer-keys",
});

export default function AnswerKeysPage() {
  return (
    <CategoryListingView
      category="answer-keys"
      titleEn="Answer Keys"
      titleHi="उत्तर कुंजी"
      description="Official model answer keys and verified objection submission dates."
      path="/answer-keys"
    />
  );
}
