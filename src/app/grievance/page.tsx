import React from "react";
import { FeedbackFormClient } from "@/components/feedback/FeedbackFormClient";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Grievance and Correction Request",
  description: "Submit a formal grievance, data correction, or takedown request to FormKhojo.",
  path: "/grievance",
});

export default function GrievancePage() {
  return (
    <FeedbackFormClient
      type="grievance"
      heading="Grievance & Correction Request (शिकायत एवं सुधार)"
      subheading="Submit formal content correction, attribution, or privacy grievances. Requests are logged and reviewed promptly."
    />
  );
}
