"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { TOOLS_CATALOG, type ToolMeta } from "@/lib/tools/catalog";

const CATEGORIES: Array<"All" | ToolMeta["category"]> = [
  "All",
  "Image",
  "PDF",
  "Calculator",
  "Documents",
];

export function ToolsHubClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ToolMeta["category"]>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS_CATALOG.filter((tool) => {
      if (category !== "All" && tool.category !== category) return false;
      if (!q) return true;
      return `${tool.title} ${tool.titleHi} ${tool.description} ${tool.category}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, category]);

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8 lg:px-8">
      <header className="rounded-3xl border border-slate-200 bg-gradient-to-br from-blue-50/80 via-white to-emerald-50/60 p-5 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2.5 text-2xl font-extrabold text-brand-blue sm:text-3xl">
              <Wrench className="h-7 w-7 text-brand-emerald" />
              मुफ़्त स्मार्ट टूल्स ({TOOLS_CATALOG.length} Free Citizen Tools)
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-700 sm:text-base">
              Photo & signature resizers, photo date stamper, passport print sheets, PDF
              merge/split/compress, 7th Pay salary estimator, loan EMI, and resume tools — all fast
              and 100% browser-local.
            </p>
          </div>
        </div>

        <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-3.5 py-2 text-xs font-bold text-emerald-950">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          Privacy Guarantee: Files stay on your device. Zero server uploads or storage.
        </p>

        {/* Search & Category Tabs */}
        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools (e.g. photo, date, pdf, salary, age)..."
              aria-label="Search tools"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] rounded-xl px-3.5 text-xs font-bold transition-colors sm:text-sm ${
                  category === cat
                    ? "bg-brand-blue text-white shadow-sm"
                    : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                }`}
              >
                {cat === "All" ? `All (${TOOLS_CATALOG.length})` : cat}
              </button>
            ))}
          </div>
        </div>
      </header>

      <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((tool) => (
          <Link
            key={tool.slug}
            href={`/tools/${tool.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand-blue hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-brand-blue-light px-2.5 py-1 text-xs font-bold text-brand-blue">
                  {tool.category}
                </span>
                {tool.popular && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                    <Sparkles className="h-3 w-3" /> Popular
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-lg font-extrabold text-slate-900 group-hover:text-brand-blue">
                {tool.title}
              </h2>
              <div className="text-sm font-semibold text-brand-emerald">{tool.titleHi}</div>
              <p className="mt-2 text-sm text-slate-600">{tool.description}</p>
            </div>
            <div className="mt-4 text-sm font-bold text-brand-blue">Open Tool →</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
