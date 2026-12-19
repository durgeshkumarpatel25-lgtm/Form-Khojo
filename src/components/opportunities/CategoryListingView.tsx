import React from "react";
import Link from "next/link";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { AdSlot } from "@/components/monetization/AdSlot";
import { repository } from "@/lib/db/repository";
import { searchOpportunities } from "@/lib/search/engine";
import { buildBreadcrumbJsonLd } from "@/lib/seo/jsonld";
import type { OpportunityCategory } from "@/lib/types";

export async function CategoryListingView({
  category,
  titleEn,
  titleHi,
  description,
  path,
}: {
  category: OpportunityCategory;
  titleEn: string;
  titleHi: string;
  description: string;
  path: string;
}) {
  const allRecords = await repository.listOpportunities();
  const { items } = searchOpportunities(allRecords, { category, limit: 30 });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: titleEn, path },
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
        / <span className="font-semibold text-slate-900">{titleEn}</span>
      </nav>

      <header className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <h1 className="text-2xl font-extrabold text-brand-blue sm:text-3xl">
          {titleHi} • {titleEn}
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-700 sm:text-base">{description}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href={`/search?category=${category}`}
            className="min-h-[44px] inline-flex items-center rounded-xl bg-brand-blue px-4 text-sm font-bold text-white hover:bg-brand-blue-dark"
          >
            Filter by State / Qualification
          </Link>
          <Link
            href="/eligibility-checker"
            className="min-h-[44px] inline-flex items-center rounded-xl border border-brand-emerald bg-white px-4 text-sm font-bold text-brand-emerald hover:bg-brand-emerald-light"
          >
            Check Your Eligibility
          </Link>
        </div>
      </header>

      <AdSlot slotId={`category-${category}`} />

      {items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-base font-semibold text-slate-800">
            No active verified listings in this category right now.
          </p>
          <Link
            href="/search"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-brand-emerald px-5 text-sm font-bold text-white"
          >
            Explore All Categories
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <OpportunityCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
