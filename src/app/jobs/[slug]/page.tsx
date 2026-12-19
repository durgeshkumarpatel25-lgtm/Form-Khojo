import React from "react";
import { notFound } from "next/navigation";
import { OpportunityDetailClient } from "@/components/opportunities/OpportunityDetailClient";
import { repository } from "@/lib/db/repository";
import { buildBreadcrumbJsonLd, buildOpportunityJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const item = await repository.getOpportunityBySlug(params.slug);
  if (!item) {
    return buildPageMetadata({
      title: "Opportunity Not Found",
      description: "The requested job or scheme listing was not found.",
      path: `/jobs/${params.slug}`,
      noIndex: true,
    });
  }
  return buildPageMetadata({
    title: item.title,
    description: item.shortSummary,
    path: `/jobs/${item.slug}`,
  });
}

export default async function OpportunityDetailPage({ params }: { params: { slug: string } }) {
  const item = await repository.getOpportunityBySlug(params.slug);
  if (!item || item.verificationStatus === "rejected") {
    notFound();
  }

  const opportunityJsonLd = buildOpportunityJsonLd(item);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: item.category.replace("-", " "), path: `/${item.category}` },
    { name: item.title, path: `/jobs/${item.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {opportunityJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(opportunityJsonLd) }}
        />
      )}
      <OpportunityDetailClient item={item} />
    </>
  );
}
