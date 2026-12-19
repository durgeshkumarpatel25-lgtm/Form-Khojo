"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Bookmark,
  Globe,
  Menu,
  Search,
  Sparkles,
  UserCheck,
  Wrench,
  X,
} from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";

export function SiteHeader() {
  const { language, setLanguage, dict, savedIds, reminders } = useFormKhojo();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [pushStatus, setPushStatus] = useState<string>("");

  async function enablePushAlerts() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPushStatus("Browser notifications are not supported on this device.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      setPushStatus("Notification permission was not granted.");
      return;
    }
    setPushStatus("Alerts enabled! Upcoming deadlines & reminders will appear here.");
  }

  return (
    <div className="no-print">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand-blue focus:px-4 focus:py-3 focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-2.5 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-lg px-1 focus-visible:outline-none"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-emerald text-base font-extrabold text-white shadow-sm">
              FK
            </span>
            <span className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight text-brand-blue">
                Form<span className="text-brand-emerald">Khojo</span>
              </span>
              <span className="text-[11px] font-semibold text-slate-600">
                All-India Portal &amp; Smart Tools
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
            <Link
              href="/search"
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-brand-blue-light hover:text-brand-blue"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {dict.nav.search}
            </Link>
            <Link
              href="/government-jobs"
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-brand-blue-light hover:text-brand-blue"
            >
              Jobs
            </Link>
            <Link
              href="/schemes"
              className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-brand-blue-light hover:text-brand-blue"
            >
              Schemes
            </Link>
            <Link
              href="/eligibility-checker"
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-brand-emerald-light hover:text-brand-emerald"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {dict.nav.eligibility}
            </Link>
            <Link
              href="/tools"
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-brand-blue-light hover:text-brand-blue"
            >
              <Wrench className="h-4 w-4" aria-hidden="true" />
              {dict.nav.tools}
            </Link>
            <Link
              href="/dashboard"
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-800 hover:bg-brand-blue-light hover:text-brand-blue"
            >
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              {dict.nav.dashboard}
            </Link>
          </nav>

          {/* Right Controls: Language, Saved, Alerts, Mobile Toggle */}
          <div className="flex items-center gap-2">
            <label htmlFor="fk-lang-select" className="sr-only">
              Select Language
            </label>
            <div className="relative flex items-center">
              <Globe
                className="pointer-events-none absolute left-2.5 h-4 w-4 text-brand-blue"
                aria-hidden="true"
              />
              <select
                id="fk-lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Language Selector"
                className="min-h-[42px] rounded-xl border border-slate-300 bg-white pl-8 pr-2.5 text-xs font-bold text-slate-900 hover:border-brand-blue sm:text-sm"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName}
                    {lang.status === "architecture_ready" ? " (Beta)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <Link
              href="/dashboard#saved"
              aria-label={`${dict.nav.saved} (${savedIds.length})`}
              className="relative hidden min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100 sm:flex"
            >
              <Bookmark className="h-4 w-4 text-brand-blue" aria-hidden="true" />
              <span className="hidden md:inline">{dict.nav.saved}</span>
              {savedIds.length > 0 && (
                <span className="rounded-full bg-brand-emerald px-1.5 py-0.5 text-xs font-bold text-white">
                  {savedIds.length}
                </span>
              )}
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setAlertsOpen((v) => !v)}
                aria-expanded={alertsOpen}
                aria-label={dict.nav.notifications}
                className="relative flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-200 px-2.5 text-slate-800 hover:bg-slate-100"
              >
                <Bell className="h-5 w-5 text-brand-blue" aria-hidden="true" />
                {reminders.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-600 text-[11px] font-bold text-white">
                    {reminders.length}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <div
                  role="dialog"
                  aria-label="Notifications and Reminders"
                  className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl"
                >
                  <div className="flex items-center justify-between pb-2">
                    <h2 className="text-sm font-bold text-slate-900">
                      Alerts &amp; Reminders ({reminders.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setAlertsOpen(false)}
                      className="rounded p-1 text-slate-500 hover:bg-slate-100"
                      aria-label="Close alerts"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {reminders.length === 0 ? (
                    <p className="py-2 text-xs text-slate-600">
                      No reminders set yet. Open any job, scheme, or scholarship and click
                      &ldquo;Set Reminder&rdquo;.
                    </p>
                  ) : (
                    <ul className="max-h-48 space-y-2 overflow-y-auto py-1">
                      {reminders.map((r) => (
                        <li key={r.opportunityId} className="rounded-lg bg-slate-50 p-2 text-xs">
                          <Link
                            href={`/jobs/${r.slug}`}
                            onClick={() => setAlertsOpen(false)}
                            className="font-semibold text-brand-blue hover:underline"
                          >
                            {r.title}
                          </Link>
                          <div className="text-slate-600">Reminder: {r.remindAtDate}</div>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-3 border-t border-slate-200 pt-3">
                    <button
                      type="button"
                      onClick={enablePushAlerts}
                      className="w-full rounded-xl bg-brand-emerald px-3 py-2 text-xs font-bold text-white hover:bg-brand-emerald-dark"
                    >
                      Enable Browser Alerts (Free)
                    </button>
                    {pushStatus && <p className="mt-1.5 text-xs text-slate-700">{pushStatus}</p>}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label="Toggle Menu"
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-slate-200 text-slate-900 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden"
          >
            <div className="grid grid-cols-1 gap-2">
              <Link
                href="/search"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[46px] items-center gap-3 rounded-xl bg-slate-50 px-4 font-semibold text-slate-900"
              >
                <Search className="h-5 w-5 text-brand-blue" /> {dict.nav.search}
              </Link>
              <Link
                href="/government-jobs"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[46px] items-center gap-3 rounded-xl bg-slate-50 px-4 font-semibold text-slate-900"
              >
                Government &amp; Private Jobs
              </Link>
              <Link
                href="/schemes"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[46px] items-center gap-3 rounded-xl bg-slate-50 px-4 font-semibold text-slate-900"
              >
                Schemes &amp; Scholarships
              </Link>
              <Link
                href="/eligibility-checker"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[46px] items-center gap-3 rounded-xl bg-slate-50 px-4 font-semibold text-slate-900"
              >
                <Sparkles className="h-5 w-5 text-brand-emerald" /> {dict.nav.eligibility}
              </Link>
              <Link
                href="/tools"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[46px] items-center gap-3 rounded-xl bg-slate-50 px-4 font-semibold text-slate-900"
              >
                <Wrench className="h-5 w-5 text-brand-blue" /> {dict.nav.tools}
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[46px] items-center gap-3 rounded-xl bg-slate-50 px-4 font-semibold text-slate-900"
              >
                <UserCheck className="h-5 w-5 text-brand-emerald" /> {dict.nav.dashboard}
              </Link>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
