import React from "react";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Terms and Conditions",
  description: "Terms of use for FormKhojo citizen assistance platform.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-10 text-slate-800">
      <h1 className="text-3xl font-extrabold text-brand-blue">Terms & Conditions</h1>
      <p>
        By using FormKhojo (formkhojo.in), you acknowledge that FormKhojo is an informational and
        utility assistance platform. Users must verify final notifications, deadlines, fees, and
        eligibility criteria on the respective official government or employer website before
        submitting applications or payments.
      </p>
      <p>
        Automated scraping, abuse of API endpoints, or unauthorized commercial redistribution is
        prohibited.
      </p>
    </div>
  );
}
