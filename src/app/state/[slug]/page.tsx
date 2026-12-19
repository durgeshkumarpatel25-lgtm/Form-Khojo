import React from "react";
import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { getStatePortalInfo, INDIA_STATE_DIRECTORY } from "@/data/india-states-districts";
import { repository } from "@/lib/db/repository";
import { searchOpportunities } from "@/lib/search/engine";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

function resolveStateName(slug: string): string {
  const matched = getStatePortalInfo(slug);
  if (matched) return matched.state;
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const stateName = resolveStateName(params.slug);
  return buildPageMetadata({
    title: `${stateName} Jobs, Districts, Schemes & Scholarships`,
    description: `Verified government jobs, private jobs, district updates, welfare schemes, and official state portal links for ${stateName}.`,
    path: `/state/${params.slug}`,
  });
}

export default async function StatePage({ params }: { params: { slug: string } }) {
  const portal = getStatePortalInfo(params.slug);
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

      <header className="rounded-2xl border border-slate-200 bg-gradient-to-r from-blue-50 to-emerald-50/70 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-brand-blue sm:text-3xl">
              {stateName} — Jobs, Districts, Schemes &amp; Updates
            </h1>
            <p className="mt-2 text-sm text-slate-700">
              Showing {stateName}-specific listings along with All-India central opportunities open
              to residents of {stateName}.
            </p>
          </div>
          {portal && (
            <a
              href={portal.officialPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-emerald px-4 text-xs font-bold text-white hover:bg-brand-emerald-dark sm:text-sm"
            >
              {portal.officialPortalName} <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>

        {portal && portal.districts.length > 0 && (
          <div className="mt-5 border-t border-slate-200/80 pt-4">
            <h2 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700">
              <MapPin className="h-4 w-4 text-brand-emerald" /> Search by District in {stateName} (
              {portal.districts.length} Districts)
            </h2>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {portal.districts.map((dist) => (
                <Link
                  key={dist}
                  href={`/search?state=${encodeURIComponent(stateName)}&q=${encodeURIComponent(dist)}`}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 hover:border-brand-blue hover:text-brand-blue"
                >
                  {dist}
                </Link>
              ))}
            </div>
          </div>
        )}
      </header>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <OpportunityCard key={item.id} item={item} />
        ))}
      </div>

      {/* All-India State Directory */}
      <section className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-lg font-extrabold text-brand-blue">
          All 36 Indian States &amp; Union Territories
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {INDIA_STATE_DIRECTORY.map((st) => (
            <Link
              key={st.slug}
              href={`/state/${st.slug}`}
              className={`rounded-full border px-3 py-1 text-xs font-bold ${
                st.state === stateName
                  ? "border-brand-blue bg-brand-blue text-white"
                  : "border-slate-300 bg-white text-slate-800 hover:border-brand-blue"
              }`}
            >
              {st.state}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
