import React from "react";
import Link from "next/link";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { INDIAN_STATES } from "@/data/sample-opportunities";
import { repository } from "@/lib/db/repository";
import { searchOpportunities } from "@/lib/search/engine";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

function resolveStateName(slug: string): string {
  const matched = INDIAN_STATES.find(
    (s) => s.toLowerCase().replace(/\s+/g, "-") === slug.toLowerCase()
  );
  if (matched) return matched;
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const stateName = resolveStateName(params.slug);
  return buildPageMetadata({
    title: `${stateName} Jobs, Schemes & Scholarships`,
    description: `Verified government jobs, private jobs, state welfare schemes, scholarships, and exam updates for ${stateName}.`,
    path: `/state/${params.slug}`,
  });
}

export default async function StatePage({ params }: { params: { slug: string } }) {
  const stateName = resolveStateName(params.slug);
  const all = await repository.listOpportunities();
  const { items } = searchOpportunities(all, { state: stateName, limit: 30 });
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: stateName, path: `/state/${params.slug}` },
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-600">
        <Link href="/" className="hover:underline">
          Home
        </Link>{" "}
        / <span className="font-semibold text-slate-900">{stateName}</span>
      </nav>

      <header className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <h1 className="text-2xl font-extrabold text-brand-blue sm:text-3xl">
          {stateName} — Jobs, Schemes & Citizen Updates
        </h1>
        <p className="mt-2 text-sm text-slate-700">
          Showing {stateName}-specific listings along with All-India central opportunities open to
          residents of {stateName}.
        </p>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <OpportunityCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
