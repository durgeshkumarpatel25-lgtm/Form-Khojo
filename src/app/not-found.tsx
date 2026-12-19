import React from "react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <div className="text-5xl font-extrabold text-brand-blue">404</div>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-600">
        The page you are looking for may have moved or does not exist. Use FormKhojo Search or go
        back to the homepage.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-brand-blue px-5 text-sm font-bold text-white"
        >
          Go to Homepage
        </Link>
        <Link
          href="/search"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-brand-emerald px-5 text-sm font-bold text-brand-emerald"
        >
          Search Opportunities
        </Link>
      </div>
    </div>
  );
}
