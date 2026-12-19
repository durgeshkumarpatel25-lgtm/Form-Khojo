import React from "react";
import { HomepageContent } from "@/components/home/HomepageContent";
import { repository } from "@/lib/db/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const opportunities = await repository.listOpportunities();
  return <HomepageContent opportunities={opportunities} />;
}
