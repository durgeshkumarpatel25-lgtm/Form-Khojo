import React from "react";
import { UserDashboardClient } from "@/components/dashboard/UserDashboardClient";
import { repository } from "@/lib/db/repository";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "My Tracker & Saved Opportunities",
  description: "Track your saved jobs, schemes, reminders, and upcoming deadlines on FormKhojo.",
  path: "/dashboard",
  noIndex: true,
});

export default async function DashboardPage() {
  const opportunities = await repository.listOpportunities();
  return <UserDashboardClient opportunities={opportunities} />;
}
