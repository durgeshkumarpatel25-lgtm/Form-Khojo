"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Bookmark,
  Globe,
  Menu,
  Search,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Wrench,
  X,
} from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";

export function SiteHeader({ isSampleMode }: { isSampleMode: boolean }) {
  const { language, setLanguage, dict, savedIds, reminders } = useFormKhojo();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [pushStatus, setPushStatus] = useState<string>("");

  async function enablePushAlerts() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPushStatus("Browser notifications not supported on this device.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") {
      setPushStatus("Notification permission was not granted.");
      return;
    }
    setPushStatus("Alerts enabled in browser! Upcoming deadlines & reminders will appear here.");
  }

  return (
    <div className="no-print">
      {/* Skip to main content link for WCAG 2.2 AA keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand-blue focus:px-4 focus:py-3 focus:text-white focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Prominent Top Non-Government Disclaimer (Hindi + English) */}
      <div
        role="region"
        aria-label="Official Independence Disclaimer"
        className="border-b border-amber-300 bg-amber-50 px-4 py-2.5 text-slate-900"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-1 text-xs sm:text-sm md:flex-row md:items-center md:justify-between">
          <p className="flex items-start gap-2 font-medium">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
            <span>{dict.disclaimerHi}</span>
          </p>
          <p className="text-slate-700 md:text-right">{dict.disclaimerEn}</p>
        </div>
      </div>

      {/* Clearly Labelled Sample Mode Indicator */}
      {isSampleMode && (
        <div className="border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-center text-xs font-semibold text-emerald-950 sm:text-sm">
          {dict.sampleDataBanner}
        </div>
      )}

      {/* Main Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          {/* Logo */}
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-2.5 rounded-lg px-1 focus-visible:outline-none"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue text-lg font-bold text-white shadow-sm">
              FK
            </span>
            <span className="flex flex-col">
              <span className="text-xl font-extrabold tracking-tight text-brand-blue">
                Form<span className="text-brand-emerald">Khojo</span>
              </span>
              <span className="text-[11px] font-medium text-slate-600">एक खोज, हजारों अवसर।</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 lg:flex">
            <Link
              href="/search"
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-brand-blue-light hover:text-brand-blue"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {dict.nav.search}
            </Link>
            <Link
              href="/eligibility-checker"
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-brand-emerald-light hover:text-brand-emerald"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {dict.nav.eligibility}
            </Link>
            <Link
              href="/tools"
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-brand-blue-light hover:text-brand-blue"
            >
              <Wrench className="h-4 w-4" aria-hidden="true" />
              {dict.nav.tools}
            </Link>
            <Link
              href="/dashboard"
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-brand-blue-light hover:text-brand-blue"
            >
              <UserCheck className="h-4 w-4" aria-hidden="true" />
              {dict.nav.dashboard}
            </Link>
          </nav>

          {/* Right Controls: Language, Saved, Alerts, Mobile Toggle */}
          <div className="flex items-center gap-2">
            {/* Language Selector */}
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
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white pl-8 pr-2.5 text-sm font-semibold text-slate-900 hover:border-brand-blue"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName}
                    {lang.status === "architecture_ready" ? " (Beta)" : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Saved Opportunities */}
            <Link
              href="/dashboard#saved"
              aria-label={`${dict.nav.saved} (${savedIds.length})`}
              className="relative flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-100"
            >
              <Bookmark className="h-4 w-4 text-brand-blue" aria-hidden="true" />
              <span className="hidden sm:inline">{dict.nav.saved}</span>
              {savedIds.length > 0 && (
                <span className="rounded-full bg-brand-emerald px-1.5 py-0.5 text-xs font-bold text-white">
                  {savedIds.length}
                </span>
              )}
            </Link>

            {/* Notifications / Reminders Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAlertsOpen((v) => !v)}
                aria-expanded={alertsOpen}
                aria-label={dict.nav.notifications}
                className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 px-2.5 text-slate-800 hover:bg-slate-100"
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
                  className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-xl"
                >
                  <div className="flex items-center justify-between pb-2">
                    <h2 className="text-sm font-bold text-slate-900">
                      Alerts & Reminders ({reminders.length})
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
                      No personal reminders yet. Open any job or scheme and click &ldquo;Set
                      Reminder&rdquo;.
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
                      className="w-full rounded-lg bg-brand-emerald px-3 py-2 text-xs font-bold text-white hover:bg-brand-emerald-dark"
                    >
                      Enable Browser Alerts (Free)
                    </button>
                    {pushStatus && <p className="mt-1.5 text-xs text-slate-700">{pushStatus}</p>}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label="Toggle Menu"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 text-slate-900 lg:hidden"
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
                className="flex min-h-[48px] items-center gap-3 rounded-lg bg-slate-50 px-4 font-semibold text-slate-900"
              >
                <Search className="h-5 w-5 text-brand-blue" /> {dict.nav.search}
              </Link>
              <Link
                href="/eligibility-checker"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center gap-3 rounded-lg bg-slate-50 px-4 font-semibold text-slate-900"
              >
                <Sparkles className="h-5 w-5 text-brand-emerald" /> {dict.nav.eligibility}
              </Link>
              <Link
                href="/tools"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center gap-3 rounded-lg bg-slate-50 px-4 font-semibold text-slate-900"
              >
                <Wrench className="h-5 w-5 text-brand-blue" /> {dict.nav.tools}
              </Link>
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center gap-3 rounded-lg bg-slate-50 px-4 font-semibold text-slate-900"
              >
                <UserCheck className="h-5 w-5 text-brand-emerald" /> {dict.nav.dashboard}
              </Link>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center gap-3 rounded-lg bg-slate-50 px-4 font-semibold text-slate-700"
              >
                {dict.nav.admin}
              </Link>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
