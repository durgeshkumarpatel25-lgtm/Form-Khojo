import { NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { getAutocompleteSuggestions, searchOpportunities } from "@/lib/search/engine";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import type { JobType, OpportunityCategory, SectorType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`api:opportunities:${ip}`, 90, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }

  const url = new URL(request.url);
  const mode = url.searchParams.get("mode");
  const records = await repository.listOpportunities();

  if (mode === "autocomplete") {
    const q = url.searchParams.get("q") || "";
    const suggestions = getAutocompleteSuggestions(records, q);
    return NextResponse.json({ suggestions });
  }

  const ageRaw = url.searchParams.get("age");
  const minSalaryRaw = url.searchParams.get("minSalary");
  const pageRaw = url.searchParams.get("page");
  const limitRaw = url.searchParams.get("limit");

  const result = searchOpportunities(records, {
    query: url.searchParams.get("q") || undefined,
    category: (url.searchParams.get("category") as OpportunityCategory | "all") || undefined,
    state: url.searchParams.get("state") || undefined,
    district: url.searchParams.get("district") || undefined,
    qualification: url.searchParams.get("qualification") || undefined,
    age: ageRaw ? Number(ageRaw) : undefined,
    casteCategory: url.searchParams.get("casteCategory") || undefined,
    gender: url.searchParams.get("gender") || undefined,
    minSalary: minSalaryRaw ? Number(minSalaryRaw) : undefined,
    jobType: (url.searchParams.get("jobType") as JobType | "") || undefined,
    feeType: (url.searchParams.get("feeType") as "free" | "paid" | "") || undefined,
    deadlineWindow:
      (url.searchParams.get("deadlineWindow") as "today" | "7days" | "30days" | "open" | "") ||
      undefined,
    sector: (url.searchParams.get("sector") as SectorType | "") || undefined,
    includeExpired: url.searchParams.get("includeExpired") === "true",
    page: pageRaw ? Number(pageRaw) : 1,
    limit: limitRaw ? Number(limitRaw) : 12,
  });

  return NextResponse.json(result, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
