"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BellPlus,
  Bookmark,
  CheckCircle2,
  ExternalLink,
  FileText,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AdSlot } from "@/components/monetization/AdSlot";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";
import type { OpportunityRecord, UserApplicationStatus } from "@/lib/types";
import { getCategoryActionLabels } from "@/lib/utils/category-labels";
import { formatReadableDate } from "@/lib/utils/date";

export function OpportunityDetailClient({ item }: { item: OpportunityRecord }) {
  const { dict, language, isSaved, toggleSave, addReminder, upsertTracked } = useFormKhojo();
  const isHindi = language === "hi";
  const saved = isSaved(item.id);
  const labels = getCategoryActionLabels(item.category, item.isFreeApplication, item.currentStage);
  const primaryActionText = isHindi ? labels.primaryActionHi : labels.primaryActionEn;
  const secondaryNoticeText = isHindi ? labels.secondaryNoticeHi : labels.secondaryNoticeEn;

  const [externalModal, setExternalModal] = useState<{
    open: boolean;
    url: string;
    label: string;
  }>({ open: false, url: "", label: "" });

  const [reminderSavedMsg, setReminderSavedMsg] = useState("");
  const [trackerStatus, setTrackerStatus] = useState<UserApplicationStatus>("interested");
  const [trackerMsg, setTrackerMsg] = useState("");

  const title = isHindi && item.titleHi ? item.titleHi : item.title;
  const organization = isHindi && item.organizationHi ? item.organizationHi : item.organization;
  const summary = isHindi && item.shortSummaryHi ? item.shortSummaryHi : item.shortSummary;
  const salaryOrBenefit =
    isHindi && item.salaryOrBenefitHi ? item.salaryOrBenefitHi : item.salaryOrBenefit;
  const feeSummary =
    isHindi && item.applicationFeeSummaryHi
      ? item.applicationFeeSummaryHi
      : item.applicationFeeSummary;
  const ageRelaxation =
    isHindi && item.ageRelaxationNoteHi ? item.ageRelaxationNoteHi : item.ageRelaxationNote;
  const selectionProcess =
    isHindi && item.selectionProcessHi ? item.selectionProcessHi : item.selectionProcess;
  const requiredDocs =
    isHindi && item.requiredDocumentsHi ? item.requiredDocumentsHi : item.requiredDocuments;
  const howToApply =
    isHindi && item.howToApplyStepsHi ? item.howToApplyStepsHi : item.howToApplySteps;

  const [originUrl, setOriginUrl] = useState(
    process.env.NEXT_PUBLIC_SITE_URL || "https://form-khojo.vercel.app"
  );

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOriginUrl(window.location.origin);
    }
  }, []);

  const shareText = encodeURIComponent(
    `${title}\n${organization}\nLast Date: ${item.applicationDeadline || "Check Official Notice"
    }\nDetails: ${originUrl}/jobs/${item.slug}`
  );

  function handleSetReminder() {
    const targetDate = item.applicationDeadline || new Date().toISOString().slice(0, 10);
    addReminder({
      opportunityId: item.id,
      slug: item.slug,
      title,
      remindAtDate: targetDate,
    });
    setReminderSavedMsg(
      isHindi
        ? `रिमाइंडर सहेजा गया (${targetDate})। ऊपर Alerts आइकन में देखें।`
        : `Reminder saved for ${targetDate}. Check the Alerts bell in the header.`
    );
  }

  function handleSaveTracker(status: UserApplicationStatus) {
    setTrackerStatus(status);
    upsertTracked({
      opportunityId: item.id,
      slug: item.slug,
      title,
      userEnteredStatus: status,
      officialStage: item.currentStage,
    });
    setTrackerMsg(
      isHindi ? "आपके 'My Tracker' में सहेजा गया।" : "Updated in your My Tracker dashboard."
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-slate-600">
        <Link href="/" className="hover:underline">
          Home
        </Link>{" "}
        /{" "}
        <Link href={`/${item.category}`} className="capitalize hover:underline">
          {item.category.replace("-", " ")}
        </Link>{" "}
        / <span className="font-semibold text-slate-900">{title}</span>
      </nav>

      {/* Main Header Card */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-brand-blue-light px-3 py-1 text-xs font-bold uppercase text-brand-blue">
            {item.category.replace("-", " ")}
          </span>
          <span className="rounded-full bg-brand-emerald-light px-3 py-1 text-xs font-bold text-brand-emerald">
            {item.currentStage}
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">{title}</h1>
        <p className="mt-1 text-base font-semibold text-brand-blue">{organization}</p>
        <p className="mt-3 text-sm text-slate-700 sm:text-base">{summary}</p>

        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600 sm:text-sm">
          <span>
            <strong>Advt / Ref No:</strong> {item.advtNumber}
          </span>
          <span className="flex items-center gap-1 text-brand-emerald font-semibold">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {dict.detail.lastVerified}: {item.lastVerifiedAt.replace("T", " ").slice(0, 16)} IST
          </span>
        </div>

        {/* 7 Required Clear Action Buttons */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href={`/eligibility-checker?focus=${encodeURIComponent(item.slug)}`}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-brand-emerald bg-brand-emerald-light px-4 text-sm font-bold text-brand-emerald hover:bg-emerald-100"
          >
            <Sparkles className="h-4 w-4" /> {dict.detail.checkEligibility}
          </Link>

          <a
            href="#required-documents"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-900 hover:bg-slate-50"
          >
            <FileText className="h-4 w-4 text-brand-blue" /> {dict.detail.viewDocuments}
          </a>

          <button
            type="button"
            onClick={() =>
              setExternalModal({
                open: true,
                url: item.officialApplyUrl,
                label: primaryActionText,
              })
            }
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-brand-emerald px-4 text-sm font-bold text-white shadow-sm hover:bg-brand-emerald-dark"
          >
            {primaryActionText} <ExternalLink className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() =>
              setExternalModal({
                open: true,
                url: item.officialNotificationPdfUrl || item.officialWebsiteUrl,
                label: secondaryNoticeText,
              })
            }
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-brand-blue px-4 text-sm font-bold text-white shadow-sm hover:bg-brand-blue-dark"
          >
            {secondaryNoticeText} <ExternalLink className="h-4 w-4" />
          </button>
        </div>

        {/* Secondary Citizen Action Row: Save, Share on WhatsApp, Set Reminder */}
        <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => toggleSave(item.id)}
            className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-sm font-semibold ${saved
                ? "border-brand-emerald bg-brand-emerald-light text-brand-emerald"
                : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
              }`}
          >
            <Bookmark className={`h-4 w-4 ${saved ? "fill-current" : ""}`} />
            {saved ? dict.detail.saved : dict.detail.save}
          </button>

          <a
            href={`https://wa.me/?text=${shareText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-green-300 bg-green-50 px-4 text-sm font-semibold text-green-900 hover:bg-green-100"
          >
            <Share2 className="h-4 w-4" /> {dict.detail.shareWhatsapp}
          </a>

          <button
            type="button"
            onClick={handleSetReminder}
            className="flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <BellPlus className="h-4 w-4 text-brand-blue" /> {dict.detail.setReminder}
          </button>
        </div>

        {reminderSavedMsg && (
          <p role="status" className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900">
            {reminderSavedMsg}
          </p>
        )}
      </section>

      {/* Safe Ad Slot separated from Apply/Download buttons */}
      <AdSlot slotId="detail-mid-banner" />

      {/* Key Details Grid (All 16 required fields) */}
      <section className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-extrabold text-brand-blue">
            {dict.detail.importantDates}
          </h2>
          <dl className="mt-3 space-y-2.5 text-sm">
            {item.importantDates.map((d, idx) => (
              <div key={idx} className="flex justify-between gap-4 border-b border-slate-100 pb-2">
                <dt className="text-slate-600">{isHindi && d.labelHi ? d.labelHi : d.label}</dt>
                <dd className="font-bold text-slate-900">
                  {formatReadableDate(d.date, isHindi ? "hi" : "en")}
                </dd>
              </div>
            ))}
            {item.applicationDeadline && (
              <div className="flex justify-between gap-4 pt-1">
                <dt className="text-slate-600">
                  {labels.isPostExamDownload ? "Important Cutoff" : "Application Deadline"}
                </dt>
                <dd className="font-bold text-rose-700">
                  {formatReadableDate(item.applicationDeadline, isHindi ? "hi" : "en")}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-extrabold text-brand-blue">
            {labels.isPostExamDownload ? "Exam & Pay Matrix Summary" : "Eligibility, Age & Benefits"}
          </h2>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div>
              <dt className="font-semibold text-slate-600">Qualification</dt>
              <dd className="font-bold text-slate-900">{item.qualifications.join(", ")}</dd>
            </div>
            {(!labels.isPostExamDownload || item.minAge || item.maxAge) && (
              <div>
                <dt className="font-semibold text-slate-600">Age Limit &amp; Relaxation</dt>
                <dd className="text-slate-900">
                  {item.minAge || item.maxAge
                    ? `${item.minAge ?? "18"} – ${item.maxAge ?? "As per rules"} years`
                    : "As per official notification"}
                  {ageRelaxation ? ` • ${ageRelaxation}` : ""}
                </dd>
              </div>
            )}
            <div>
              <dt className="font-semibold text-slate-600">
                {labels.isPostExamDownload ? "Post / Pay Scale" : "Salary / Scheme Benefit"}
              </dt>
              <dd className="font-bold text-brand-emerald">{salaryOrBenefit}</dd>
            </div>
            {typeof item.totalVacancies === "number" && (
              <div>
                <dt className="font-semibold text-slate-600">Total Vacancies</dt>
                <dd className="font-bold text-slate-900">{item.totalVacancies.toLocaleString("en-IN")}</dd>
              </div>
            )}
            <div>
              <dt className="font-semibold text-slate-600">
                {labels.isPostExamDownload ? "Access / Download Fee" : "Application Fees"}
              </dt>
              <dd className="text-slate-900">{feeSummary}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Selection Process & Required Documents */}
      <section className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-extrabold text-brand-blue">
            {dict.detail.selectionProcess}
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-800">
            {selectionProcess.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>

        <div id="required-documents" className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-extrabold text-brand-blue">
            {isHindi ? labels.documentsHeadingHi : labels.documentsHeadingEn}
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-800">
            {requiredDocs.map((doc, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-emerald" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/tools/photo-resizer"
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-brand-blue hover:bg-slate-200"
            >
              Use Photo Resizer →
            </Link>
            <Link
              href="/tools/document-checklist"
              className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-brand-emerald hover:bg-slate-200"
            >
              Open Document Checklist →
            </Link>
          </div>
        </div>
      </section>

      {/* Step-by-Step Instructions */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-extrabold text-brand-blue">
          {isHindi ? labels.stepsHeadingHi : labels.stepsHeadingEn}
        </h2>
        <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm text-slate-800 sm:text-base">
          {howToApply.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        <div className="mt-4 rounded-xl bg-blue-50 p-3 text-xs text-slate-800 sm:text-sm">
          <strong>Official Website:</strong>{" "}
          <span className="font-mono text-brand-blue">{item.officialWebsiteUrl}</span> (Always
          confirm URL ends with the genuine domain before logging in).
        </div>
      </section>

      {/* Permanent Recruitment Lifecycle Timeline */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-extrabold text-brand-blue">
          {dict.detail.recruitmentTimeline}
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Permanent Recruitment ID: <code>{item.recruitmentId || item.id}</code> • Only officially
          verified stages are shown.
        </p>
        <ol className="mt-4 space-y-3 border-l-2 border-brand-emerald pl-4">
          {item.lifecycleEvents.map((ev) => (
            <li key={ev.id} className="text-sm">
              <div className="font-bold text-slate-900">
                {ev.stage}{" "}
                <span className="ml-2 text-xs font-normal text-slate-600">
                  ({formatReadableDate(ev.eventDate, isHindi ? "hi" : "en")})
                </span>
              </div>
              <div className="text-slate-700">{isHindi && ev.summaryHi ? ev.summaryHi : ev.summary}</div>
            </li>
          ))}
        </ol>
      </section>

      {/* User Personal Application Tracker Widget */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <h2 className="text-base font-extrabold text-slate-900">
          Personal Application Tracker (Your Status — Stored Locally / Account)
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Distinguished clearly from Official Status ({item.currentStage}).
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ["interested", "Interested"],
              ["applied_by_user", "Applied by Me"],
              ["admit_card_downloaded", "Admit Card Downloaded"],
              ["exam_appeared", "Exam Appeared"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => handleSaveTracker(val)}
              className={`min-h-[40px] rounded-xl border px-3 text-xs font-bold ${trackerStatus === val
                  ? "border-brand-blue bg-brand-blue text-white"
                  : "border-slate-300 bg-white text-slate-800"
                }`}
            >
              {label}
            </button>
          ))}
        </div>
        {trackerMsg && <p className="mt-2 text-xs font-semibold text-brand-emerald">{trackerMsg}</p>}
      </section>

      {/* External Official Website Warning Modal */}
      {externalModal.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ext-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-6 w-6 shrink-0 text-amber-600" />
              <div>
                <h2 id="ext-modal-title" className="text-lg font-extrabold text-slate-900">
                  {dict.detail.externalWarningTitle}
                </h2>
                <p className="mt-2 text-sm text-slate-700">{dict.detail.externalWarningBody}</p>
                <div className="mt-3 rounded-lg bg-slate-100 p-3 font-mono text-xs break-all text-brand-blue">
                  {externalModal.url}
                </div>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setExternalModal({ open: false, url: "", label: "" })}
                className="min-h-[44px] rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-800 hover:bg-slate-50"
              >
                {dict.detail.cancel}
              </button>
              <a
                href={externalModal.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setExternalModal({ open: false, url: "", label: "" })}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-emerald px-5 text-sm font-bold text-white hover:bg-brand-emerald-dark"
              >
                {dict.detail.continueOfficial} <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
