"use client";

import React from "react";
import Link from "next/link";
import { Bookmark, Calendar, CheckCircle2, GraduationCap, MapPin } from "lucide-react";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";
import type { OpportunityRecord } from "@/lib/types";
import { daysUntilDeadlineIst, formatReadableDate } from "@/lib/utils/date";

export function OpportunityCard({ item }: { item: OpportunityRecord }) {
  const { language, isSaved, toggleSave } = useFormKhojo();
  const saved = isSaved(item.id);
  const daysLeft = daysUntilDeadlineIst(item.applicationDeadline);
  const isHindi = language === "hi";
  const displayTitle = isHindi && item.titleHi ? item.titleHi : item.title;
  const displayOrg = isHindi && item.organizationHi ? item.organizationHi : item.organization;

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-brand-blue/50 hover:shadow-md sm:p-5">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-brand-blue-light px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-blue">
              {item.category.replace("-", " ")}
            </span>
            {item.isSampleData && (
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                SAMPLE
              </span>
            )}
            {item.isSponsored && (
              <span className="rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-bold text-slate-800">
                {item.sponsorLabel || "Sponsored"}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => toggleSave(item.id)}
            aria-label={saved ? "Remove from saved" : "Save opportunity"}
            aria-pressed={saved}
            className={`flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border px-2.5 text-xs font-semibold ${
              saved
                ? "border-brand-emerald bg-brand-emerald-light text-brand-emerald"
                : "border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
          </button>
        </div>

        <h3 className="mt-3 text-base font-extrabold leading-snug text-slate-900 sm:text-lg">
          <Link href={`/jobs/${item.slug}`} className="hover:text-brand-blue hover:underline">
            {displayTitle}
          </Link>
        </h3>
        <p className="mt-1 text-xs font-semibold text-slate-600 sm:text-sm">{displayOrg}</p>

        <div className="mt-3 space-y-1.5 text-xs text-slate-700 sm:text-sm">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 shrink-0 text-brand-emerald" aria-hidden="true" />
            <span>{item.state}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <GraduationCap className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden="true" />
            <span className="truncate">{item.qualifications.slice(0, 3).join(", ")}</span>
          </div>
          {item.applicationDeadline && (
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 shrink-0 text-brand-blue" aria-hidden="true" />
              <span>
                {isHindi ? "अंतिम तिथि:" : "Last Date:"}{" "}
                <strong className="text-slate-900">
                  {formatReadableDate(item.applicationDeadline, isHindi ? "hi" : "en")}
                </strong>
              </span>
            </div>
          )}
        </div>

        {daysLeft !== null && daysLeft >= 0 && daysLeft <= 7 && (
          <div className="mt-2.5 inline-block rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-800">
            {daysLeft === 0
              ? isHindi
                ? "आज अंतिम तिथि!"
                : "Closes Today!"
              : isHindi
                ? `${daysLeft} दिन शेष`
                : `${daysLeft} days left`}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="flex items-center gap-1 text-xs font-semibold text-brand-emerald">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {item.isFreeApplication ? (isHindi ? "निःशुल्क आवेदन" : "Free Form") : item.currentStage}
          </span>
        </span>

        <Link
          href={`/jobs/${item.slug}`}
          className="inline-flex min-h-[42px] shrink-0 items-center rounded-xl bg-brand-blue px-4 text-xs font-bold text-white hover:bg-brand-blue-dark sm:text-sm"
        >
          {isHindi ? "विवरण देखें →" : "View Details →"}
        </Link>
      </div>
    </article>
  );
}
