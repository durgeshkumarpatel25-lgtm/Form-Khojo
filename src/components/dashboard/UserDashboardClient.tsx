"use client";

import React from "react";
import Link from "next/link";
import { Bell, Bookmark, CheckCircle2, Trash2, UserCheck } from "lucide-react";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";
import type { OpportunityRecord } from "@/lib/types";
import { daysUntilDeadlineIst } from "@/lib/utils/date";

export function UserDashboardClient({ opportunities }: { opportunities: OpportunityRecord[] }) {
  const { savedIds, toggleSave, reminders, removeReminder, tracked, clearLocalData } = useFormKhojo();

  const savedItems = opportunities.filter((o) => savedIds.includes(o.id));
  const upcomingDeadlines = opportunities
    .filter((o) => {
      const d = daysUntilDeadlineIst(o.applicationDeadline);
      return d !== null && d >= 0 && d <= 14;
    })
    .slice(0, 4);
  const admitAlerts = opportunities.filter((o) => o.category === "admit-cards").slice(0, 3);
  const resultAlerts = opportunities.filter((o) => o.category === "results").slice(0, 3);
  const recommended = opportunities.slice(0, 3);

  return (
    <div className="mx-auto w-full max-w-6xl px-3 py-6 sm:px-6 sm:py-8">
      <header className="rounded-2xl border border-slate-200 bg-gradient-to-r from-blue-50 to-emerald-50/70 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-extrabold text-brand-blue sm:text-3xl">
              <UserCheck className="h-7 w-7 text-brand-emerald" />
              My Saved Tracker &amp; Alerts
            </h1>
            <p className="mt-1 text-sm text-slate-700">
              No account or login required. Your saved jobs, reminders, and application status stay
              privately on your device.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-brand-emerald shadow-sm">
            <CheckCircle2 className="h-4 w-4" /> Zero-Login Privacy Mode
          </span>
        </div>
      </header>

      {/* Saved Jobs & Schemes */}
      <section id="saved" className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-brand-blue">
          <Bookmark className="h-5 w-5" /> Saved Jobs &amp; Schemes ({savedItems.length})
        </h2>
        {savedItems.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            No saved items yet. Tap the Bookmark icon on any job, scheme, or scholarship card.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {savedItems.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <Link href={`/jobs/${item.slug}`} className="font-bold text-slate-900 hover:text-brand-blue">
                    {item.title}
                  </Link>
                  <div className="text-xs text-slate-600">
                    {item.category} • Deadline: {item.applicationDeadline || "See Official Portal"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleSave(item.id)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Application Tracker (Clearly distinguishing User-entered vs Official status) */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-extrabold text-brand-blue">
          Application Tracker ({tracked.length})
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Your personal notes/status are kept clearly separate from officially verified recruitment
          stages.
        </p>
        {tracked.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            Open any listing and select your application status under &ldquo;Personal Application
            Tracker&rdquo;.
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-600">
                  <th className="py-2 pr-4">Listing</th>
                  <th className="py-2 pr-4">User-Entered Status</th>
                  <th className="py-2">Officially Verified Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tracked.map((t) => (
                  <tr key={t.opportunityId}>
                    <td className="py-2.5 pr-4 font-bold">
                      <Link href={`/jobs/${t.slug}`} className="text-brand-blue hover:underline">
                        {t.title}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800">
                        User-Entered: {t.userEnteredStatus.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="py-2.5">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900">
                        Official: {t.officialStage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Reminders & Alerts Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-brand-blue">
            <Bell className="h-5 w-5" /> Personal Reminders ({reminders.length})
          </h2>
          {reminders.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No reminders set.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {reminders.map((r) => (
                <li key={r.opportunityId} className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
                  <div>
                    <Link href={`/jobs/${r.slug}`} className="font-bold text-slate-900 hover:underline">
                      {r.title}
                    </Link>
                    <div className="text-xs text-slate-600">Target Date: {r.remindAtDate}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeReminder(r.opportunityId)}
                    className="text-xs font-bold text-red-600"
                  >
                    Clear
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-base font-extrabold text-brand-blue">
            Upcoming Deadlines, Admit Cards &amp; Results
          </h2>
          <div className="mt-3 space-y-3 text-sm">
            {upcomingDeadlines.length > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase text-rose-700">Closing in 14 Days</h3>
                {upcomingDeadlines.map((o) => (
                  <div key={o.id} className="mt-1">
                    <Link href={`/jobs/${o.slug}`} className="font-semibold text-slate-900 hover:underline">
                      {o.title}
                    </Link>{" "}
                    <span className="text-xs text-slate-600">({o.applicationDeadline})</span>
                  </div>
                ))}
              </div>
            )}
            <div>
              <h3 className="text-xs font-bold uppercase text-brand-emerald">Admit Card Alerts</h3>
              {admitAlerts.map((o) => (
                <div key={o.id} className="mt-1">
                  <Link href={`/jobs/${o.slug}`} className="font-semibold text-slate-900 hover:underline">
                    {o.title}
                  </Link>
                </div>
              ))}
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-brand-blue">Result Alerts</h3>
              {resultAlerts.map((o) => (
                <div key={o.id} className="mt-1">
                  <Link href={`/jobs/${o.slug}`} className="font-semibold text-slate-900 hover:underline">
                    {o.title}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Recommended Opportunities */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-extrabold text-brand-blue">Recommended Opportunities</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {recommended.map((o) => (
            <Link
              key={o.id}
              href={`/jobs/${o.slug}`}
              className="rounded-xl border border-slate-200 p-4 hover:border-brand-blue"
            >
              <div className="text-xs font-bold uppercase text-brand-emerald">{o.category}</div>
              <div className="mt-1 text-sm font-bold text-slate-900">{o.title}</div>
            </Link>
          ))}
        </div>
      </section>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={clearLocalData}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 text-xs font-bold text-red-700 hover:bg-red-100"
        >
          <Trash2 className="h-4 w-4" /> Clear All Local Saved Data
        </button>
      </div>
    </div>
  );
}
