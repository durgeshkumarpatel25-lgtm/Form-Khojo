import React from "react";
import { FeedbackFormClient } from "@/components/feedback/FeedbackFormClient";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Report Incorrect Information",
  description: "Report an outdated deadline, broken official link, or incorrect listing detail on FormKhojo.",
  path: "/report-incorrect",
});

export default function ReportIncorrectPage() {
  return (
    <FeedbackFormClient
      type="incorrect_info"
      heading="Report Incorrect Information (गलत जानकारी की रिपोर्ट करें)"
      subheading="Found an outdated deadline, typo, or broken official URL? Tell us the page link and our verification team will update it immediately."
    />
  );
}
