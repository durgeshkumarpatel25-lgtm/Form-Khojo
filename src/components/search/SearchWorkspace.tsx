"use client";

import React, { useEffect, useState } from "react";
import { Filter, RotateCcw } from "lucide-react";
import { OpportunityCard } from "@/components/opportunities/OpportunityCard";
import { HeroSearchBar } from "@/components/search/HeroSearchBar";
import { INDIAN_STATES, QUALIFICATIONS_LIST } from "@/data/sample-opportunities";
import { getDistrictsForState } from "@/data/india-states-districts";
import type { OpportunityRecord, SearchResult } from "@/lib/types";

export function SearchWorkspace({
  initialQuery = "",
  initialCategory = "all",
  initialState = "All",
  initialDeadlineWindow = "",
}: {
  initialQuery?: string;
  initialCategory?: string;
  initialState?: string;
  initialDeadlineWindow?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [state, setState] = useState(initialState);
  const [district, setDistrict] = useState("");
  const [qualification, setQualification] = useState("");
  const [age, setAge] = useState("");
  const [casteCategory, setCasteCategory] = useState("");
  const [gender, setGender] = useState("");
  const [minSalary, setMinSalary] = useState("");
  const [jobType, setJobType] = useState("");
  const [feeType, setFeeType] = useState("");
  const [deadlineWindow, setDeadlineWindow] = useState(initialDeadlineWindow);
  const [sector, setSector] = useState("");
  const [showFilters, setShowFilters] = useState(true);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);

  useEffect(() => {
    setQuery(initialQuery);
    setDeadlineWindow(initialDeadlineWindow);
  }, [initialQuery, initialDeadlineWindow]);

  useEffect(() => {
    const controller = new AbortController();
    async function runSearch() {
      setLoading(true);
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (category && category !== "all") params.set("category", category);
      if (state && state !== "All") params.set("state", state);
      if (district) params.set("district", district);
      if (qualification) params.set("qualification", qualification);
      if (age) params.set("age", age);
      if (casteCategory) params.set("casteCategory", casteCategory);
      if (gender) params.set("gender", gender);
      if (minSalary) params.set("minSalary", minSalary);
      if (jobType) params.set("jobType", jobType);
      if (feeType) params.set("feeType", feeType);
      if (deadlineWindow) params.set("deadlineWindow", deadlineWindow);
      if (sector) params.set("sector", sector);

      try {
        const res = await fetch(`/api/opportunities?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as SearchResult;
          setResult(data);
        }
      } catch {
        // Ignore aborted fetch
      } finally {
        setLoading(false);
      }
    }
    runSearch();
    return () => controller.abort();
  }, [
    query,
    category,
    state,
    district,
    qualification,
    age,
    casteCategory,
    gender,
    minSalary,
    jobType,
    feeType,
    deadlineWindow,
    sector,
  ]);

  function resetAll() {
    setQuery("");
    setCategory("all");
    setState("All");
    setDistrict("");
    setQualification("");
    setAge("");
    setCasteCategory("");
    setGender("");
    setMinSalary("");
    setJobType("");
    setFeeType("");
    setDeadlineWindow("");
    setSector("");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold text-brand-blue sm:text-3xl">
          यूनिवर्सल खोज (Universal Search)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Search across Hindi, English & Hinglish with smart typo tolerance and 11 citizen filters.
        </p>
        <div className="mt-4">
          <HeroSearchBar initialQuery={query} />
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-900"
          >
            <Filter className="h-4 w-4 text-brand-blue" />
            {showFilters ? "Hide Filters" : "Show All 11 Filters"}
          </button>

          <button
            type="button"
            onClick={resetAll}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-slate-700 hover:bg-slate-200"
          >
            <RotateCcw className="h-4 w-4" /> Reset Filters
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              aria-label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="all">All Categories</option>
              <option value="government-jobs">Government Jobs</option>
              <option value="private-jobs">Private Jobs</option>
              <option value="schemes">Government Schemes</option>
              <option value="scholarships">Scholarships</option>
              <option value="admissions">Admissions</option>
              <option value="admit-cards">Admit Cards</option>
              <option value="results">Results</option>
              <option value="answer-keys">Answer Keys</option>
            </select>

            <select
              aria-label="State"
              value={state}
              onChange={(e) => {
                setState(e.target.value);
                setDistrict("");
              }}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="All">All States &amp; UTs (36)</option>
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {getDistrictsForState(state).length > 0 ? (
              <select
                aria-label="District"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="">All Districts in {state}</option>
                {getDistrictsForState(state).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="District (e.g. Raipur, Noida)"
                aria-label="District"
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            )}

            <select
              aria-label="Qualification"
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">Any Qualification</option>
              {QUALIFICATIONS_LIST.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>

            <input
              type="number"
              min={14}
              max={85}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Your Age (e.g. 22)"
              aria-label="Age"
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            />

            <select
              aria-label="Social Category"
              value={casteCategory}
              onChange={(e) => setCasteCategory(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">All Categories (UR/OBC/SC/ST/EWS)</option>
              <option value="General">General</option>
              <option value="OBC">OBC</option>
              <option value="SC">SC</option>
              <option value="ST">ST</option>
              <option value="EWS">EWS</option>
              <option value="PwD">PwD</option>
            </select>

            <select
              aria-label="Gender"
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">All Genders</option>
              <option value="female">Female / Women Only</option>
              <option value="male">Male</option>
            </select>

            <select
              aria-label="Minimum Salary or Benefit"
              value={minSalary}
              onChange={(e) => setMinSalary(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">Any Salary / Benefit</option>
              <option value="10000">Rs. 10,000+/month</option>
              <option value="20000">Rs. 20,000+/month</option>
              <option value="35000">Rs. 35,000+/month</option>
            </select>

            <select
              aria-label="Job Type"
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">All Opportunity Types</option>
              <option value="full-time">Full-time</option>
              <option value="contract">Contract</option>
              <option value="apprentice">Apprentice</option>
              <option value="scheme">Scheme</option>
              <option value="scholarship">Scholarship</option>
              <option value="admission">Admission</option>
            </select>

            <select
              aria-label="Application Fees"
              value={feeType}
              onChange={(e) => setFeeType(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">Any Fee (Free or Paid)</option>
              <option value="free">Free Application (Rs. 0)</option>
              <option value="paid">Fee Applicable</option>
            </select>

            <select
              aria-label="Application Deadline"
              value={deadlineWindow}
              onChange={(e) => setDeadlineWindow(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">Any Active Deadline</option>
              <option value="today">Closing Today</option>
              <option value="7days">Closing in 7 Days</option>
              <option value="30days">Closing in 30 Days</option>
              <option value="open">All Open</option>
            </select>

            <select
              aria-label="Sector"
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm"
            >
              <option value="">Both Govt & Private</option>
              <option value="government">Government Sector</option>
              <option value="private">Private Sector</option>
            </select>
          </div>
        )}
      </div>

      {/* Results Header */}
      <div aria-live="polite" className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-700">
          {loading ? "Searching..." : `Found ${result?.total ?? 0} verified opportunities`}
        </p>
        {result?.correctedQuery && (
          <p className="text-sm text-brand-blue">
            Showing matches including spelling fix: <strong>{result.correctedQuery}</strong>
          </p>
        )}
      </div>

      {/* Results Grid */}
      {result && result.items.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {result.items.map((item: OpportunityRecord) => (
            <OpportunityCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        !loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">
              No exact matches found for your filters.
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Try clearing district/age filters or explore these popular alternatives:
            </p>
            {result?.alternatives && result.alternatives.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {result.alternatives.map((alt) => (
                  <OpportunityCard key={alt.id} item={alt} />
                ))}
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}
