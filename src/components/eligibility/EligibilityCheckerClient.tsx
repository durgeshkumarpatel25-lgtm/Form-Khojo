"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ExternalLink, HelpCircle, ShieldAlert, Sparkles } from "lucide-react";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";
import { INDIAN_STATES } from "@/data/sample-opportunities";
import type { EligibilityRuleEvaluation } from "@/lib/types";

export function EligibilityCheckerClient() {
  const { language } = useFormKhojo();
  const isHindi = language === "hi";
  const [focusSlug, setFocusSlug] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      setFocusSlug(sp.get("focus") || "");
    }
  }, []);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [naturalLanguageQuery, setNaturalLanguageQuery] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [education, setEducation] = useState("");
  const [occupation, setOccupation] = useState("");
  const [annualIncomeRange, setAnnualIncomeRange] = useState("");
  const [category, setCategory] = useState("");
  const [gender, setGender] = useState("");
  const [isFarmer, setIsFarmer] = useState<boolean | undefined>(undefined);
  const [hasDisability, setHasDisability] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<EligibilityRuleEvaluation[] | null>(null);
  const [ruleVersion, setRuleVersion] = useState("");
  const [usedAi, setUsedAi] = useState(false);

  async function runCheck() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          naturalLanguageQuery: naturalLanguageQuery || undefined,
          dateOfBirth: dateOfBirth || undefined,
          state: state || undefined,
          district: district || undefined,
          education: education || undefined,
          occupation: occupation || undefined,
          annualIncomeRange: annualIncomeRange || undefined,
          category: category || undefined,
          gender: gender || undefined,
          isFarmer,
          hasDisability,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to evaluate eligibility.");
      } else {
        setResults(data.evaluations || []);
        setRuleVersion(data.ruleEngineVersion || "");
        setUsedAi(Boolean(data.usedAiInterpreter));
      }
    } catch {
      setError("Network error while checking eligibility. Please retry.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <header className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-brand-blue sm:text-3xl">
          <Sparkles className="h-7 w-7 text-brand-emerald" />
          {isHindi ? "पात्रता जाँच (AI Eligibility Checker)" : "AI Eligibility Checker"}
        </h1>
        <p className="mt-2 text-sm text-slate-700 sm:text-base">
          Answer simple optional questions or describe your profile in Hindi/English/Hinglish.
          Decisions use verified versioned rules — AI only helps understand your query and never
          invents rules.
        </p>
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Privacy Notice: Do NOT enter Aadhaar numbers, bank account details, passwords, or OTPs.
            Every optional question can be skipped.
          </span>
        </div>
      </header>

      {/* Step Indicator */}
      <div className="mt-6 flex items-center gap-2 text-xs font-bold sm:text-sm">
        {[1, 2, 3].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStep(s as 1 | 2 | 3)}
            className={`min-h-[40px] flex-1 rounded-xl border px-3 ${
              step === s
                ? "border-brand-blue bg-brand-blue text-white"
                : "border-slate-200 bg-white text-slate-700"
            }`}
          >
            Step {s}: {s === 1 ? "Basic & Quick Query" : s === 2 ? "Education & Income" : "Category & Review"}
          </button>
        ))}
      </div>

      {/* Step Form */}
      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-800">
                Describe in your own words (Optional — Hindi / English / Hinglish)
              </label>
              <textarea
                rows={2}
                value={naturalLanguageQuery}
                onChange={(e) => setNaturalLanguageQuery(e.target.value)}
                placeholder="Example: Main Chhattisgarh se mahila hoon aur 12th pass hoon"
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-bold text-slate-800">
                  Date of Birth (Optional)
                </label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-800">State (Optional)</label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  <option value="">Skip / Select State</option>
                  {INDIAN_STATES.filter((s) => s !== "All India").map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800">District (Optional)</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Raipur, Gautam Buddha Nagar"
                className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-bold text-slate-800">
                Highest Education (Optional)
              </label>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="">Skip / Select</option>
                <option value="Below 8th">Below 8th</option>
                <option value="8th Pass">8th Pass</option>
                <option value="10th Pass">10th Pass</option>
                <option value="12th Pass">12th Pass</option>
                <option value="ITI">ITI</option>
                <option value="Diploma">Diploma</option>
                <option value="Graduate">Graduate</option>
                <option value="MCA">MCA</option>
                <option value="Post Graduate">Post Graduate</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800">Occupation (Optional)</label>
              <select
                value={occupation}
                onChange={(e) => {
                  setOccupation(e.target.value);
                  setIsFarmer(e.target.value === "Farmer");
                }}
                className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="">Skip / Select</option>
                <option value="Student">Student</option>
                <option value="Farmer">Farmer</option>
                <option value="Job Seeker">Job Seeker</option>
                <option value="Self-Employed">Self-Employed / Worker</option>
                <option value="Senior Citizen">Senior Citizen</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-bold text-slate-800">
                Annual Family Income Range (Optional)
              </label>
              <select
                value={annualIncomeRange}
                onChange={(e) => setAnnualIncomeRange(e.target.value)}
                className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="">Skip / Select</option>
                <option value="Below 2.5 Lakh">Below Rs. 2.5 Lakh</option>
                <option value="2.5 - 5 Lakh">Rs. 2.5 – 5 Lakh</option>
                <option value="5 - 8 Lakh">Rs. 5 – 8 Lakh</option>
                <option value="Above 8 Lakh">Above Rs. 8 Lakh</option>
              </select>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-bold text-slate-800">Category (Optional)</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="">Skip / Select</option>
                <option value="General">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800">Gender (Optional)</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="">Skip / Select</option>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 sm:col-span-2">
              <input
                type="checkbox"
                checked={hasDisability}
                onChange={(e) => setHasDisability(e.target.checked)}
                className="h-4 w-4"
              />
              Person with Benchmark Disability (PwBD — Optional, for age relaxation check)
            </label>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
                className="min-h-[44px] rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-800"
              >
                ← Back
              </button>
            )}
            {step < 3 && (
              <button
                type="button"
                onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
                className="min-h-[44px] rounded-xl border border-brand-blue px-4 text-sm font-bold text-brand-blue"
              >
                Next / Skip Step →
              </button>
            )}
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={runCheck}
            className="min-h-[48px] rounded-xl bg-brand-emerald px-6 font-bold text-white hover:bg-brand-emerald-dark disabled:opacity-50"
          >
            {loading ? "Checking Rules..." : "Check Eligibility Now"}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-bold text-red-800">
            {error}
          </p>
        )}
      </section>

      {/* Evaluation Output */}
      {results && (
        <section aria-live="polite" className="mt-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-slate-900">Eligibility Evaluation Results</h2>
            <span className="text-xs font-semibold text-slate-600">
              Rule Engine v{ruleVersion} {usedAi ? "• NL parsed with Gemini" : "• Deterministic Parser"}
            </span>
          </div>

          {[...results]
            .sort((a, b) => {
              if (focusSlug && a.opportunitySlug === focusSlug) return -1;
              if (focusSlug && b.opportunitySlug === focusSlug) return 1;
              return 0;
            })
            .map((item) => {
            const isFocused = Boolean(focusSlug && item.opportunitySlug === focusSlug);
            const badgeStyle =
              item.status === "POTENTIALLY_ELIGIBLE"
                ? "bg-emerald-100 text-emerald-950 border-emerald-300"
                : item.status === "NOT_ELIGIBLE"
                  ? "bg-rose-100 text-rose-950 border-rose-300"
                  : "bg-amber-100 text-amber-950 border-amber-300";

            const statusLabel =
              item.status === "POTENTIALLY_ELIGIBLE"
                ? "Potentially Eligible"
                : item.status === "NOT_ELIGIBLE"
                  ? "Not Eligible Under Listed Rules"
                  : "More Information Required";

            return (
              <article
                key={item.ruleId}
                className={`rounded-2xl border bg-white p-5 ${
                  isFocused ? "border-2 border-brand-blue ring-2 ring-blue-100" : "border-slate-200"
                }`}
              >
                {isFocused && (
                  <div className="mb-2 inline-block rounded-full bg-brand-blue px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Focused Opportunity Rule
                  </div>
                )}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {isHindi ? item.titleHi : item.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Rule ID: {item.ruleId} • Verified: {item.lastVerifiedDate}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badgeStyle}`}
                  >
                    {item.status === "POTENTIALLY_ELIGIBLE" && <CheckCircle2 className="h-4 w-4" />}
                    {item.status === "NOT_ELIGIBLE" && <AlertCircle className="h-4 w-4" />}
                    {item.status === "MORE_INFO_REQUIRED" && <HelpCircle className="h-4 w-4" />}
                    {statusLabel}
                  </span>
                </div>

                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-800">
                  {(isHindi ? item.reasonsHi : item.reasons).map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>

                {item.missingFields.length > 0 && (
                  <p className="mt-2 text-xs font-semibold text-amber-900">
                    Missing details needed: {item.missingFields.join(", ")}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-3 text-xs font-bold">
                  {item.opportunitySlug && (
                    <Link href={`/jobs/${item.opportunitySlug}`} className="text-brand-blue hover:underline">
                      View Listing Details →
                    </Link>
                  )}
                  <a
                    href={item.officialSourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-emerald hover:underline"
                  >
                    Official Source <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
