import React from "react";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Privacy Policy",
  description: "How FormKhojo protects citizen privacy, local document processing, and optional account data.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-10 text-slate-800">
      <h1 className="text-3xl font-extrabold text-brand-blue">Privacy Policy</h1>
      <p>
        FormKhojo respects citizen privacy and follows data minimization principles:
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>No Sensitive Government/Financial Data:</strong> FormKhojo never requests or
          stores Aadhaar numbers, PAN/bank account details, passwords, or OTPs.
        </li>
        <li>
          <strong>Local Browser Processing:</strong> Photo Resizer, Signature Resizer, PDF Tools,
          and Resume Builder process files directly inside your browser and do not permanently store
          personal documents on our servers.
        </li>
        <li>
          <strong>Optional Accounts & Deletion:</strong> Core search, eligibility checks, and tools
          work without login. If you create an optional account, you can delete your account and all
          saved data anytime from the Dashboard.
        </li>
      </ul>
    </div>
  );
}
