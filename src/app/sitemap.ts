import type { MetadataRoute } from "next";
import { CITIZEN_BLOG_GUIDES } from "@/data/blogs";
import { INDIAN_STATES } from "@/data/sample-opportunities";
import { repository } from "@/lib/db/repository";
import { getSiteBaseUrl } from "@/lib/seo/metadata";
import { TOOLS_CATALOG } from "@/lib/tools/catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteBaseUrl();
  const now = new Date();

  const staticRoutes = [
    "",
    "/search",
    "/government-jobs",
    "/private-jobs",
    "/schemes",
    "/scholarships",
    "/admissions",
    "/admit-cards",
    "/results",
    "/answer-keys",
    "/tools",
    "/blogs",
    "/eligibility-checker",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/disclaimer",
    "/report-incorrect",
    "/grievance",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: path === "" ? 1.0 : 0.8,
  }));

  const toolRoutes = TOOLS_CATALOG.map((t) => ({
    url: `${baseUrl}/tools/${t.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const stateRoutes = INDIAN_STATES.filter((s) => s !== "All India").map((state) => ({
    url: `${baseUrl}/state/${state.toLowerCase().replace(/\s+/g, "-")}`,
    lastModified: now,
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));

  const blogRoutes = CITIZEN_BLOG_GUIDES.map((b) => ({
    url: `${baseUrl}/blogs/${b.slug}`,
    lastModified: new Date(b.publishedDate),
    changeFrequency: "weekly" as const,
    priority: 0.75,
  }));

  const opportunities = await repository.listOpportunities();
  const oppRoutes = opportunities.map((o) => ({
    url: `${baseUrl}/jobs/${o.slug}`,
    lastModified: new Date(o.lastVerifiedAt || now),
    changeFrequency: "daily" as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...toolRoutes, ...stateRoutes, ...blogRoutes, ...oppRoutes];
}
