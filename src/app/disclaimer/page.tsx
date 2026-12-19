import React from "react";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Disclaimer",
  description: "Official non-government independence disclaimer for FormKhojo.",
  path: "/disclaimer",
});

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-10 text-slate-800">
      <h1 className="text-3xl font-extrabold text-brand-blue">Official Disclaimer</h1>
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 font-semibold text-amber-950">
        <p>
          FormKhojo एक स्वतंत्र गैर-सरकारी प्लेटफॉर्म है। अंतिम जानकारी और आवेदन के लिए संबंधित
          आधिकारिक वेबसाइट देखें।
        </p>
        <p className="mt-2">
          FormKhojo is an independent non-government platform. Always refer to the respective
          official website for final information and application.
        </p>
      </div>
      <p>
        FormKhojo is not affiliated with, endorsed by, or connected to the Government of India, any
        State Government, UPSC, SSC, Railway Recruitment Boards, or any public recruitment agency.
      </p>
    </div>
  );
}
