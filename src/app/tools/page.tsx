import React from "react";
import { ToolsHubClient } from "@/components/tools/ToolsHubClient";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "18 Free Citizen Tools — Photo Resizer, Date Stamper, PDF & Calculators",
  description:
    "18 free Indian exam & form assistance tools running 100% locally in your browser without uploading or storing personal documents.",
  path: "/tools",
});

export default function ToolsHubPage() {
  return <ToolsHubClient />;
}
