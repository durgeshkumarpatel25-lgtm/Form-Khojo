import React from "react";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "About Us",
  description: "About FormKhojo — an independent, non-government Indian digital assistance platform.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-10 text-slate-800">
      <h1 className="text-3xl font-extrabold text-brand-blue">About FormKhojo (formkhojo.in)</h1>
      <p className="text-base font-semibold text-brand-emerald">एक खोज, हजारों अवसर।</p>
      <p>
        FormKhojo is an independent, non-government Indian digital assistance platform created to
        help students, job seekers, farmers, women, and senior citizens discover verified
        opportunities and understand official application steps in clear, simple language.
      </p>
      <h2 className="text-xl font-bold text-slate-900">Our Principles</h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Zero Government Impersonation:</strong> We never display government emblems or
          imitate government login portals.
        </li>
        <li>
          <strong>Verified Official Destinations:</strong> Apply links redirect only to verified
          official portals with clear external link notices.
        </li>
        <li>
          <strong>Privacy First:</strong> Utility tools run locally in your browser. We never
          collect Aadhaar numbers, bank details, passwords, or OTPs.
        </li>
      </ul>
    </div>
  );
}
