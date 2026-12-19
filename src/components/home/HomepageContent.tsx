"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  FileCheck2,
  FileKey2,
  GraduationCap,
  IdCard,
  Landmark,
  MapPin,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { AdSlot } from "@/components/monetization/AdSlot";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";
import { HeroSearchBar } from "@/components/search/HeroSearchBar";
import { INDIAN_STATES } from "@/data/sample-opportunities";
import { TOOLS_CATALOG } from "@/lib/tools/catalog";
import type { OpportunityRecord } from "@/lib/types";
import { daysUntilDeadlineIst } from "@/lib/utils/date";

const QUICK_STATES = [
  "Chhattisgarh",
  "Uttar Pradesh",
  "Madhya Pradesh",
  "Bihar",
  "Rajasthan",
  "Maharashtra",
  "Delhi",
  "West Bengal",
];

export function HomepageContent({ opportunities }: { opportunities: OpportunityRecord[] }) {
  const { dict, language } = useFormKhojo();
  const isHindi = language === "hi";
  const [selectedState, setSelectedState] = useState<string>("Chhattisgarh");

  const categories = [
    { href: "/government-jobs", label: dict.categories.governmentJobs, icon: Landmark, color: "text-brand-blue bg-brand-blue-light ring-blue-100" },
    { href: "/private-jobs", label: dict.categories.privateJobs, icon: Building2, color: "text-brand-emerald bg-brand-emerald-light ring-emerald-100" },
    { href: "/schemes", label: dict.categories.schemes, icon: Briefcase, color: "text-brand-blue bg-brand-blue-light ring-blue-100" },
    { href: "/scholarships", label: dict.categories.scholarships, icon: GraduationCap, color: "text-brand-emerald bg-brand-emerald-light ring-emerald-100" },
    { href: "/admissions", label: dict.categories.admissions, icon: Award, color: "text-brand-blue bg-brand-blue-light ring-blue-100" },
    { href: "/admit-cards", label: dict.categories.admitCards, icon: IdCard, color: "text-brand-emerald bg-brand-emerald-light ring-emerald-100" },
    { href: "/results", label: dict.categories.results, icon: FileCheck2, color: "text-brand-blue bg-brand-blue-light ring-blue-100" },
    { href: "/answer-keys", label: dict.categories.answerKeys, icon: FileKey2, color: "text-brand-emerald bg-brand-emerald-light ring-emerald-100" },
    { href: "/tools", label: dict.categories.freeTools, icon: Wrench, color: "text-brand-blue bg-brand-blue-light ring-blue-100" },
    { href: "/eligibility-checker", label: dict.categories.eligibilityChecker, icon: Sparkles, color: "text-brand-emerald bg-brand-emerald-light ring-emerald-100" },
  ];

  const featuredTools = useMemo(() => TOOLS_CATALOG.filter((t) => t.popular).slice(0, 6), []);
  const latestUpdates = useMemo(() => opportunities.slice(0, 6), [opportunities]);

  const closingSoon = useMemo(
    () =>
      opportunities
        .filter((o) => {
          const d = daysUntilDeadlineIst(o.applicationDeadline);
          return d !== null && d >= 0 && d <= 15;
        })
        .slice(0, 3),
    [opportunities]
  );

  const admitCards = useMemo(
    () => opportunities.filter((o) => o.category === "admit-cards").slice(0, 3),
    [opportunities]
  );

  const results = useMemo(
    () => opportunities.filter((o) => o.category === "results").slice(0, 3),
    [opportunities]
  );

  const popularSchemes = useMemo(
    () => opportunities.filter((o) => o.category === "schemes").slice(0, 3),
    [opportunities]
  );

  const nearYou = useMemo(
    () =>
      opportunities
        .filter(
          (o) =>
            o.state.toLowerCase() === selectedState.toLowerCase() ||
            o.state.toLowerCase() === "all india"
        )
        .slice(0, 3),
    [opportunities, selectedState]
  );

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-8 lg:px-8">
      {/* Attractive Hero with Visual Illustration */}
      <section className="rounded-3xl border border-slate-200 bg-gradient-to-br from-blue-50/90 via-white to-emerald-50/70 p-5 shadow-sm sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="text-center lg:col-span-8 lg:text-left">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-bold text-brand-emerald shadow-sm">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>
                {isHindi
                  ? "100% मुफ़्त • बिना लॉगिन खोज • केवल आधिकारिक लिंक"
                  : `All-India Platform • No Login Required • ${TOOLS_CATALOG.length} Smart Free Tools`}
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-brand-blue sm:text-4xl lg:text-5xl">
              {dict.hero.headingHi}
            </h1>
            <p className="mt-2 text-base font-bold text-brand-emerald sm:text-xl">
              {dict.hero.headingEn}
            </p>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
              {dict.hero.subtext}
            </p>

            <div className="mt-6">
              <HeroSearchBar />
            </div>
          </div>

          <div className="hidden lg:col-span-4 lg:flex lg:justify-end">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero-citizen.svg"
              alt="FormKhojo All-India Opportunities and Tools"
              className="w-full max-w-sm rounded-2xl shadow-sm"
            />
          </div>
        </div>

        {/* 4-Pill Platform Capabilities Strip */}
        <div className="mt-6 grid grid-cols-2 gap-2.5 text-xs font-semibold text-slate-700 sm:grid-cols-4 sm:text-sm">
          <Link
            href="/state/chhattisgarh"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-sm hover:border-brand-blue"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-blue" />
            <span>36 States &amp; Districts</span>
          </Link>
          <Link
            href="/tools"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-sm hover:border-brand-emerald"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-emerald" />
            <span>{TOOLS_CATALOG.length} Free Smart Tools</span>
          </Link>
          <Link
            href="/blogs"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-sm hover:border-brand-blue"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-blue" />
            <span>Auto-Expiry &amp; Guides</span>
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-sm hover:border-brand-emerald"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-emerald" />
            <span>Zero Login Required</span>
          </Link>
        </div>
      </section>

      {/* 10 Category Cards */}
      <section aria-labelledby="cat-heading" className="mt-8 sm:mt-10">
        <div className="flex items-center justify-between gap-2">
          <h2 id="cat-heading" className="text-lg font-extrabold text-slate-900 sm:text-2xl">
            {dict.sections.browseCategories}
          </h2>
          <Link
            href="/tools"
            className="text-xs font-bold text-brand-emerald hover:underline sm:text-sm"
          >
            {isHindi ? `सभी ${TOOLS_CATALOG.length} टूल्स देखें →` : `Explore All ${TOOLS_CATALOG.length} Smart Tools →`}
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.href}
                href={cat.href}
                className="group flex min-h-[108px] flex-col items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-white p-3.5 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-blue hover:shadow-md sm:p-4"
              >
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 transition-transform group-hover:scale-105 ${cat.color}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="text-xs font-bold leading-snug text-slate-900 sm:text-sm">
                  {cat.label}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Smart Tools Showcase with Visual */}
      <section className="mt-10 rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50/70 via-white to-blue-50/60 p-5 sm:p-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="text-lg font-extrabold text-brand-blue sm:text-2xl">
              Popular Smart Form &amp; Document Tools (100% Private &amp; Free)
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              Automatic A4 Image-to-PDF, Exact-KB Photo/Signature Resizer, Name &amp; Date Stamper,
              and Executive Resume Builder — no uploads, instant download.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredTools.map((tool) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm transition-colors hover:border-brand-emerald"
                >
                  <div className="text-sm font-extrabold text-slate-900">{tool.title}</div>
                  <div className="text-xs font-semibold text-brand-emerald">{tool.titleHi}</div>
                </Link>
              ))}
            </div>
          </div>
          <div className="flex justify-center lg:col-span-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/tools-suite.svg"
              alt="Automatic A4 Image to PDF and Exact KB Tools"
              loading="lazy"
              className="w-full max-w-xs rounded-2xl border border-slate-200 bg-white shadow-sm"
            />
          </div>
        </div>
      </section>

      <AdSlot slotId="homepage-top-banner" />

      <SectionBlock
        title={dict.sections.latestUpdates}
        viewAllHref="/search"
        viewAllLabel={dict.sections.viewAll}
        items={latestUpdates}
        emptyMessage="All verified updates will appear here."
      />

      {closingSoon.length > 0 && (
        <SectionBlock
          title={dict.sections.closingSoon}
          viewAllHref="/search?deadlineWindow=7days"
          viewAllLabel={dict.sections.viewAll}
          items={closingSoon}
          emptyMessage="No listings closing within the next 15 days."
        />
      )}

      <SectionBlock
        title={dict.sections.recentAdmitCards}
        viewAllHref="/admit-cards"
        viewAllLabel={dict.sections.viewAll}
        items={admitCards}
        emptyMessage="No admit cards announced yet."
      />

      <SectionBlock
        title={dict.sections.latestResults}
        viewAllHref="/results"
        viewAllLabel={dict.sections.viewAll}
        items={results}
        emptyMessage="No recent results published yet."
      />

      <SectionBlock
        title={dict.sections.popularSchemes}
        viewAllHref="/schemes"
        viewAllLabel={dict.sections.viewAll}
        items={popularSchemes}
        emptyMessage="No popular schemes listed yet."
      />

      {/* All-India & State Opportunities Near You */}
      <section
        aria-labelledby="near-you-heading"
        className="mt-12 rounded-3xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6"
      >
        <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2
                id="near-you-heading"
                className="flex items-center gap-2 text-lg font-extrabold text-slate-900 sm:text-2xl"
              >
                <MapPin className="h-6 w-6 text-brand-emerald" aria-hidden="true" />
                {dict.sections.nearYou} (All 36 States &amp; UTs)
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  id="home-state-picker"
                  aria-label="Select Your State"
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 sm:flex-none"
                >
                  {INDIAN_STATES.filter((s) => s !== "All India").map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <Link
                  href={`/state/${selectedState.toLowerCase().replace(/\s+/g, "-")}`}
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-brand-blue px-4 text-xs font-bold text-white hover:bg-brand-blue-dark sm:text-sm"
                >
                  {isHindi ? "राज्य पेज →" : "Open State Page →"}
                </Link>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_STATES.map((st) => (
                <Link
                  key={st}
                  href={`/state/${st.toLowerCase().replace(/\s+/g, "-")}`}
                  className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue"
                >
                  {st}
                </Link>
              ))}
            </div>
          </div>
          <div className="hidden lg:col-span-3 lg:flex lg:justify-end">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/all-india-network.svg"
              alt="All-India State Coverage Network"
              loading="lazy"
              className="h-28 rounded-xl border border-slate-200 bg-white"
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {nearYou.map((item) => (
            <OpportunityCard key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionBlock({
  title,
  viewAllHref,
  viewAllLabel,
  items,
  emptyMessage,
}: {
  title: string;
  viewAllHref: string;
  viewAllLabel: string;
  items: OpportunityRecord[];
  emptyMessage: string;
}) {
  return (
    <section className="mt-10 sm:mt-12">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-2.5">
        <h2 className="text-lg font-extrabold text-slate-900 sm:text-2xl">{title}</h2>
        <Link
          href={viewAllHref}
          className="inline-flex min-h-[40px] shrink-0 items-center text-xs font-bold text-brand-blue hover:underline sm:text-sm"
        >
          {viewAllLabel} →
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          {emptyMessage}
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <OpportunityCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
