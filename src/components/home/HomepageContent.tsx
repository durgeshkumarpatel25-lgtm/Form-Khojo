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
import type { OpportunityRecord } from "@/lib/types";
import { daysUntilDeadlineIst } from "@/lib/utils/date";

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
      {/* Professional Citizen-First Hero */}
      <section className="rounded-3xl border border-slate-200 bg-gradient-to-br from-blue-50/90 via-white to-emerald-50/60 px-4 py-7 text-center shadow-sm sm:px-10 sm:py-12">
        <div className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-bold text-brand-emerald shadow-sm">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>
            {isHindi
              ? "100% मुफ़्त • बिना लॉगिन खोज • केवल आधिकारिक लिंक"
              : "100% Free • No Login Required • Verified Official Links"}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-brand-blue sm:text-4xl lg:text-5xl">
          {dict.hero.headingHi}
        </h1>
        <p className="mt-1.5 text-lg font-bold text-brand-emerald sm:text-2xl">
          {dict.hero.headingEn}
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
          {dict.hero.subtext}
        </p>

        <div className="mt-6">
          <HeroSearchBar />
        </div>

        {/* 3-Step Simplicity + Quick Feature Strip */}
        <div className="mx-auto mt-6 grid max-w-3xl grid-cols-1 gap-2.5 text-xs font-semibold text-slate-700 sm:grid-cols-3 sm:text-sm">
          <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-blue" />
            <span>1. {isHindi ? "आसानी से खोजें" : "Search in Hindi/English"}</span>
          </div>
          <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-emerald" />
            <span>2. {isHindi ? "पात्रता व दस्तावेज़ समझें" : "Check Rules & Documents"}</span>
          </div>
          <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-blue" />
            <span>3. {isHindi ? "आधिकारिक वेबसाइट से भरें" : "Apply on Official Site"}</span>
          </div>
        </div>
      </section>

      {/* 10 Category Cards — Responsive 2 cols mobile, 3 tablet, 5 desktop */}
      <section aria-labelledby="cat-heading" className="mt-8 sm:mt-10">
        <div className="flex items-center justify-between gap-2">
          <h2 id="cat-heading" className="text-lg font-extrabold text-slate-900 sm:text-2xl">
            {dict.sections.browseCategories}
          </h2>
          <Link
            href="/tools"
            className="text-xs font-bold text-brand-emerald hover:underline sm:text-sm"
          >
            {isHindi ? "18 स्मार्ट टूल्स देखें →" : "18 Smart Tools →"}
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

      {/* Safe Ad Placement away from Apply/Download buttons */}
      <AdSlot slotId="homepage-top-banner" />

      {/* Latest Updates */}
      <SectionBlock
        title={dict.sections.latestUpdates}
        viewAllHref="/search"
        viewAllLabel={dict.sections.viewAll}
        items={latestUpdates}
        emptyMessage="No verified active updates available in current mode."
      />

      {/* Closing Soon */}
      <SectionBlock
        title={dict.sections.closingSoon}
        viewAllHref="/search?deadlineWindow=7days"
        viewAllLabel={dict.sections.viewAll}
        items={closingSoon}
        emptyMessage="No listings closing within the next 15 days."
      />

      {/* Recently Released Admit Cards */}
      <SectionBlock
        title={dict.sections.recentAdmitCards}
        viewAllHref="/admit-cards"
        viewAllLabel={dict.sections.viewAll}
        items={admitCards}
        emptyMessage="No admit cards announced yet."
      />

      {/* Latest Results */}
      <SectionBlock
        title={dict.sections.latestResults}
        viewAllHref="/results"
        viewAllLabel={dict.sections.viewAll}
        items={results}
        emptyMessage="No recent results published yet."
      />

      {/* Popular Schemes */}
      <SectionBlock
        title={dict.sections.popularSchemes}
        viewAllHref="/schemes"
        viewAllLabel={dict.sections.viewAll}
        items={popularSchemes}
        emptyMessage="No popular schemes listed yet."
      />

      {/* Opportunities Near You */}
      <section aria-labelledby="near-you-heading" className="mt-12 rounded-3xl border border-slate-200 bg-slate-50/70 p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="near-you-heading"
            className="flex items-center gap-2 text-lg font-extrabold text-slate-900 sm:text-2xl"
          >
            <MapPin className="h-6 w-6 text-brand-emerald" aria-hidden="true" />
            {dict.sections.nearYou}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="home-state-picker" className="text-xs font-bold text-slate-700 sm:text-sm">
              {isHindi ? "अपना राज्य चुनें:" : "Your State:"}
            </label>
            <select
              id="home-state-picker"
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
              {isHindi ? "राज्य पेज →" : "State Page →"}
            </Link>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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
