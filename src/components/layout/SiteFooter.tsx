"use client";

import React from "react";
import Link from "next/link";
import { useFormKhojo } from "@/components/providers/FormKhojoProvider";

export function SiteFooter() {
  const { dict } = useFormKhojo();

  return (
    <footer className="no-print mt-16 border-t border-slate-200 bg-slate-50 text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="text-xl font-extrabold text-brand-blue">
              Form<span className="text-brand-emerald">Khojo</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-700">{dict.tagline}</p>
            <p className="mt-3 text-sm text-slate-600">{dict.disclaimerHi}</p>
            <p className="mt-2 text-xs text-slate-600">{dict.disclaimerEn}</p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Quick Sections
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/government-jobs" className="hover:text-brand-blue hover:underline">
                  Government Jobs
                </Link>
              </li>
              <li>
                <Link href="/private-jobs" className="hover:text-brand-blue hover:underline">
                  Private Jobs
                </Link>
              </li>
              <li>
                <Link href="/schemes" className="hover:text-brand-blue hover:underline">
                  Government Schemes
                </Link>
              </li>
              <li>
                <Link href="/scholarships" className="hover:text-brand-blue hover:underline">
                  Scholarships
                </Link>
              </li>
              <li>
                <Link href="/tools" className="hover:text-brand-blue hover:underline">
                  Free Online Tools
                </Link>
              </li>
              <li>
                <Link href="/eligibility-checker" className="hover:text-brand-blue hover:underline">
                  AI Eligibility Checker
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
              Trust, Safety & Legal
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-brand-blue hover:underline">
                  {dict.footer.about}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand-blue hover:underline">
                  {dict.footer.contact}
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-brand-blue hover:underline">
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-brand-blue hover:underline">
                  {dict.footer.terms}
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-brand-blue hover:underline">
                  {dict.footer.disclaimer}
                </Link>
              </li>
              <li>
                <Link href="/report-incorrect" className="hover:text-brand-blue hover:underline">
                  {dict.footer.reportIncorrect}
                </Link>
              </li>
              <li>
                <Link href="/grievance" className="hover:text-brand-blue hover:underline">
                  {dict.footer.grievance}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-center text-xs text-slate-600">
          {dict.footer.copyright}
        </div>
      </div>
    </footer>
  );
}
