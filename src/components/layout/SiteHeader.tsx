"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Bookmark,
  Globe,
  Home,
  Search,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";

export function SiteHeader() {
  const pathname = usePathname();
  const { language, setLanguage, dict, savedIds, reminders } = useFormKhojo();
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

  const navLinks = [
    { href: "/", label: dict.nav.home, icon: Home },
    { href: "/search", label: dict.nav.search, icon: Search },
    { href: "/government-jobs", label: "Govt Jobs" },
    { href: "/private-jobs", label: "Private Jobs" },
    { href: "/schemes", label: "Schemes" },
    { href: "/scholarships", label: "Scholarships" },
    { href: "/admit-cards", label: "Admit Cards" },
    { href: "/results", label: "Results" },
    { href: "/eligibility-checker", label: dict.nav.eligibility, icon: Sparkles },
    { href: "/tools", label: dict.nav.tools, icon: Wrench },
    { href: "/blogs", label: "Guides" },
    { href: "/dashboard", label: dict.nav.dashboard, icon: Bookmark },
  ];

  return (
    <div className="no-print w-full">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand-blue focus:px-4 focus:py-3 focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
        {/* Top Brand + Controls Row (Always fits cleanly on 320px+ mobile & desktop) */}
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex min-h-[42px] shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue to-brand-emerald text-sm font-extrabold text-white shadow-sm sm:h-10 sm:w-10 sm:text-base">
              FK
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-extrabold tracking-tight text-brand-blue sm:text-xl">
                Form<span className="text-brand-emerald">Khojo</span>
              </span>
              <span className="hidden text-[11px] font-semibold text-slate-600 sm:block">
                All-India Portal &amp; Smart Tools
              </span>
            </span>
          </Link>

          {/* Right Controls */}
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <label htmlFor="fk-lang-select" className="sr-only">
              Select Language
            </label>
            <div className="relative flex items-center">
              <Globe
                className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-brand-blue sm:left-2.5 sm:h-4 sm:w-4"
                aria-hidden="true"
              />
              <select
                id="fk-lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Language Selector"
                className="min-h-[40px] max-w-[125px] rounded-xl border border-slate-300 bg-white pl-7 pr-1.5 text-xs font-bold text-slate-900 hover:border-brand-blue sm:max-w-none sm:pl-8 sm:pr-2.5 sm:text-sm"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.nativeName}
                  </option>
                ))}
              </select>
            </div>

            <Link
              href="/dashboard#saved"
              aria-label={`${dict.nav.saved} (${savedIds.length})`}
              className="relative flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 sm:px-3 sm:text-sm"
            >
              <Bookmark className="h-4 w-4 text-brand-blue" aria-hidden="true" />
              <span className="hidden md:inline">{dict.nav.saved}</span>
              {savedIds.length > 0 && (
                <span className="rounded-full bg-brand-emerald px-1.5 py-0.5 text-[11px] font-bold text-white">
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
                className="relative flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 px-2 text-slate-800 hover:bg-slate-100"
              >
                <Bell className="h-4 w-4 text-brand-blue sm:h-5 sm:w-5" aria-hidden="true" />
                {reminders.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-600 text-[10px] font-bold text-white">
                    {reminders.length}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <div
                  role="dialog"
                  aria-label="Notifications and Reminders"
                  className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:w-80"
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
                      No reminders set yet. Open any job or scheme and click &ldquo;Set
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
                      className="w-full rounded-xl bg-brand-emerald px-3 py-2 text-xs font-bold text-white hover:bg-brand-emerald-dark"
                    >
                      Enable Browser Alerts (Free)
                    </button>
                    {pushStatus && <p className="mt-1.5 text-xs text-slate-700">{pushStatus}</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Always-Visible Full-Width Navigation Menu Bar (3-col App Grid on Mobile, Sleek Row on Tablet/Desktop) */}
        <nav
          aria-label="Primary Navigation"
          className="w-full border-t border-slate-100 bg-slate-50/90"
        >
          <div className="mx-auto grid w-full max-w-7xl grid-cols-3 gap-1.5 px-3 py-2 sm:flex sm:flex-wrap sm:items-center sm:px-6 lg:px-8">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg px-2 py-1 text-center text-[11px] font-bold transition-colors sm:justify-start sm:px-3 sm:text-sm ${
                    active
                      ? "bg-brand-blue text-white shadow-sm"
                      : "bg-white text-slate-800 ring-1 ring-slate-200/80 hover:bg-brand-blue-light hover:text-brand-blue"
                  }`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </header>
    </div>
  );
}
