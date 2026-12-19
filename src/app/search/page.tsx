import React from "react";
import { SearchWorkspace } from "@/components/search/SearchWorkspace";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Search Jobs, Schemes, Scholarships & Results",
  description:
    "Universal bilingual search across Government Jobs, Private Jobs, Schemes, Scholarships, Admit Cards and Results in India.",
  path: "/search",
});

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string; category?: string; state?: string; deadlineWindow?: string };
}) {
  return (
    <SearchWorkspace
      initialQuery={searchParams.q || ""}
      initialCategory={searchParams.category || "all"}
      initialState={searchParams.state || "All"}
      initialDeadlineWindow={searchParams.deadlineWindow || ""}
    />
  );
}
