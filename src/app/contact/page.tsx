import React from "react";
import { FeedbackFormClient } from "@/components/feedback/FeedbackFormClient";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Contact Us",
  description: "Contact FormKhojo support for inquiries, feedback, or partnership questions.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <FeedbackFormClient
      type="contact"
      heading="Contact FormKhojo"
      subheading="Reach out for citizen support, technical issues, or feedback. Email: support@formkhojo.in"
    />
  );
}
