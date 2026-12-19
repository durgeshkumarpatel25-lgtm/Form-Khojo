import type { OpportunityRecord } from "@/lib/types";
import { isDeadlineExpiredIst } from "@/lib/utils/date";
import { getSiteBaseUrl } from "./metadata";

export function buildBreadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  const baseUrl = getSiteBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path}`,
    })),
  };
}

/**
 * Generates JobPosting or GovernmentService JSON-LD.
 * Automatically omits JobPosting structured data once a job deadline has expired.
 */
export function buildOpportunityJsonLd(record: OpportunityRecord): Record<string, unknown> | null {
  const baseUrl = getSiteBaseUrl();
  const expired = isDeadlineExpiredIst(record.applicationDeadline);

  if (record.category === "government-jobs" || record.category === "private-jobs") {
    if (expired) {
      // Remove expired job structured data appropriately per SEO guidelines
      return null;
    }
    return {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: record.title,
      description: record.shortSummary,
      datePosted: record.applicationStartDate || record.lastVerifiedAt.slice(0, 10),
      validThrough: record.applicationDeadline ? `${record.applicationDeadline}T23:59:59+05:30` : undefined,
      employmentType: record.jobType === "contract" ? "CONTRACTOR" : "FULL_TIME",
      hiringOrganization: {
        "@type": "Organization",
        name: record.organization,
        sameAs: record.officialWebsiteUrl,
      },
      jobLocation: {
        "@type": "Place",
        address: {
          "@type": "PostalAddress",
          addressRegion: record.state,
          addressLocality: record.district || record.state,
          addressCountry: "IN",
        },
      },
      url: `${baseUrl}/jobs/${record.slug}`,
    };
  }

  if (record.category === "schemes" || record.category === "scholarships") {
    return {
      "@context": "https://schema.org",
      "@type": "GovernmentService",
      name: record.title,
      serviceType: record.category === "scholarships" ? "Scholarship Information" : "Welfare Scheme Information",
      provider: {
        "@type": "Organization",
        name: record.organization,
        url: record.officialWebsiteUrl,
      },
      areaServed: {
        "@type": "AdministrativeArea",
        name: record.state,
      },
      url: `${baseUrl}/jobs/${record.slug}`,
    };
  }

  return null;
}

export function buildWebsiteSearchJsonLd() {
  const baseUrl = getSiteBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "FormKhojo",
    alternateName: "formkhojo.in",
    url: baseUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildToolJsonLd(tool: {
  slug: string;
  title: string;
  description: string;
}) {
  const baseUrl = getSiteBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${tool.title} — FormKhojo`,
    url: `${baseUrl}/tools/${tool.slug}`,
    description: tool.description,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (Web Browser)",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
  };
}
