"use client";

import React, { useState } from "react";

export function FeedbackFormClient({
  type,
  heading,
  subheading,
}: {
  type: "incorrect_info" | "grievance" | "contact" | "general";
  heading: string;
  subheading: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [relatedUrl, setRelatedUrl] = useState("");
  const [message, setMessage] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name, email, relatedUrl, message }),
      });
      const body = await res.json();
      if (res.ok) {
        setStatusMsg(`Thank you! Reference ID: ${body.id}. Our review team will inspect this.`);
        setName("");
        setEmail("");
        setRelatedUrl("");
        setMessage("");
      } else {
        setStatusMsg(body.error || "Please check your inputs (minimum 10 chars message).");
      }
    } catch {
      setStatusMsg("Network error submitting request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-extrabold text-brand-blue sm:text-3xl">{heading}</h1>
      <p className="mt-2 text-sm text-slate-700 sm:text-base">{subheading}</p>

      <form
        onSubmit={onSubmit}
        className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label className="block text-sm font-bold text-slate-800">Your Name *</label>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-800">Email (Optional)</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-800">
            Related FormKhojo or Official URL (Optional)
          </label>
          <input
            type="text"
            value={relatedUrl}
            onChange={(e) => setRelatedUrl(e.target.value)}
            placeholder="https://formkhojo.in/jobs/..."
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-800">
            Details / Correction Request *
          </label>
          <textarea
            required
            minLength={10}
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Do NOT share Aadhaar, bank details, passwords, or OTPs."
            className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="min-h-[48px] rounded-xl bg-brand-emerald px-6 font-bold text-white hover:bg-brand-emerald-dark disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit Request"}
        </button>
        {statusMsg && (
          <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900">
            {statusMsg}
          </p>
        )}
      </form>
    </div>
  );
}
