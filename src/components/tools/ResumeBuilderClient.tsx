"use client";

import React, { useEffect, useState } from "react";
import { Plus, Printer, RotateCcw, Trash2, Upload } from "lucide-react";

type ResumeTemplate = "classic" | "modern-sidebar" | "minimal-emerald";

interface EducationRow {
  degree: string;
  institution: string;
  year: string;
  score: string;
}

interface ExperienceRow {
  role: string;
  organization: string;
  duration: string;
  highlights: string;
}

interface ProjectRow {
  title: string;
  stack: string;
  summary: string;
}

interface ResumeState {
  template: ResumeTemplate;
  fullName: string;
  headline: string;
  phone: string;
  email: string;
  location: string;
  linkUrl: string;
  photoDataUrl: string;
  summary: string;
  education: EducationRow[];
  experience: ExperienceRow[];
  projects: ProjectRow[];
  technicalSkills: string;
  softSkills: string;
  certifications: string;
  languages: string;
  declaration: string;
  place: string;
}

const EMPTY_RESUME: ResumeState = {
  template: "modern-sidebar",
  fullName: "",
  headline: "",
  phone: "",
  email: "",
  location: "",
  linkUrl: "",
  photoDataUrl: "",
  summary: "",
  education: [{ degree: "", institution: "", year: "", score: "" }],
  experience: [{ role: "", organization: "", duration: "", highlights: "" }],
  projects: [{ title: "", stack: "", summary: "" }],
  technicalSkills: "",
  softSkills: "",
  certifications: "",
  languages: "",
  declaration: "",
  place: "",
};

const DRAFT_KEY = "fk_resume_draft_v2";

function WatermarkText({
  value,
  watermark,
  className = "",
}: {
  value: string;
  watermark: string;
  className?: string;
}) {
  if (value.trim()) {
    return <span className={className}>{value}</span>;
  }
  return (
    <span
      className={`select-none italic text-slate-400/80 print:hidden ${className}`}
      aria-label={`Placeholder guide: ${watermark}`}
    >
      [{watermark}]
    </span>
  );
}

export function ResumeBuilderClient() {
  const [data, setData] = useState<ResumeState>(EMPTY_RESUME);
  const [hideWatermarksOnScreen, setHideWatermarksOnScreen] = useState(false);
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        setData({ ...EMPTY_RESUME, ...JSON.parse(saved) });
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  function handlePhotoUpload(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () =>
      setData((prev) => ({ ...prev, photoDataUrl: String(reader.result || "") }));
    reader.readAsDataURL(file);
  }

  function resetAll() {
    setData(EMPTY_RESUME);
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // noop
    }
  }

  const hasEducation = data.education.some((e) => e.degree || e.institution);
  const hasExperience = data.experience.some((e) => e.role || e.organization);
  const hasProjects = data.projects.some((p) => p.title || p.summary);

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold uppercase text-slate-600">Template:</span>
          {(
            [
              ["modern-sidebar", "Modern Two-Column"],
              ["classic", "Classic ATS Executive"],
              ["minimal-emerald", "Minimal Clean"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setData((p) => ({ ...p, template: id }))}
              className={`min-h-[38px] rounded-xl px-3 text-xs font-bold ${
                data.template === id
                  ? "bg-brand-blue text-white shadow-sm"
                  : "border border-slate-300 bg-white text-slate-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={hideWatermarksOnScreen}
              onChange={(e) => setHideWatermarksOnScreen(e.target.checked)}
              className="h-4 w-4"
            />
            Final Preview (Hide Watermarks)
          </label>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-rose-700 hover:bg-rose-50"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Clear All
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-brand-emerald px-4 text-xs font-bold text-white hover:bg-brand-emerald-dark"
          >
            <Printer className="h-4 w-4" /> Download / Print A4 PDF
          </button>
        </div>
      </div>

      {/* Mobile/Tablet Tab Switcher (Side-by-Side automatically on Desktop xl+) */}
      <div className="no-print grid grid-cols-2 gap-2 rounded-2xl border border-slate-200 bg-slate-100 p-1.5 xl:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("edit")}
          className={`min-h-[42px] rounded-xl text-xs font-extrabold ${
            mobileTab === "edit" ? "bg-brand-blue text-white shadow-sm" : "text-slate-700"
          }`}
        >
          1. Edit Details
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`min-h-[42px] rounded-xl text-xs font-extrabold ${
            mobileTab === "preview" ? "bg-brand-emerald text-white shadow-sm" : "text-slate-700"
          }`}
        >
          2. Live A4 Preview
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Form Inputs (All Empty — Watermark Placeholders Only) */}
        <div
          className={`no-print space-y-5 xl:col-span-5 ${
            mobileTab === "edit" ? "block" : "hidden xl:block"
          }`}
        >
          {/* 1. Personal Info */}
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-brand-blue">
              1. Personal Information
            </h2>
            <input
              type="text"
              value={data.fullName}
              onChange={(e) => setData((p) => ({ ...p, fullName: e.target.value }))}
              placeholder="Enter Full Name (e.g. Priya Verma)"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
            <input
              type="text"
              value={data.headline}
              onChange={(e) => setData((p) => ({ ...p, headline: e.target.value }))}
              placeholder="Target Job Role / Title (e.g. Junior Software Engineer / Graduate)"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="tel"
                value={data.phone}
                onChange={(e) => setData((p) => ({ ...p, phone: e.target.value }))}
                placeholder="Mobile Number"
                className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
              />
              <input
                type="email"
                value={data.email}
                onChange={(e) => setData((p) => ({ ...p, email: e.target.value }))}
                placeholder="Email Address"
                className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={data.location}
                onChange={(e) => setData((p) => ({ ...p, location: e.target.value }))}
                placeholder="City, State (e.g. Raipur, CG)"
                className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
              />
              <input
                type="text"
                value={data.linkUrl}
                onChange={(e) => setData((p) => ({ ...p, linkUrl: e.target.value }))}
                placeholder="LinkedIn / Portfolio URL (Optional)"
                className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 text-xs font-bold text-slate-800 hover:bg-slate-100">
                <Upload className="h-4 w-4 text-brand-blue" />
                <span>{data.photoDataUrl ? "Change Photo" : "Add Photo (Optional)"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
                />
              </label>
              {data.photoDataUrl && (
                <button
                  type="button"
                  onClick={() => setData((p) => ({ ...p, photoDataUrl: "" }))}
                  className="text-xs font-bold text-rose-700"
                >
                  Remove Photo
                </button>
              )}
            </div>
          </section>

          {/* 2. Career Objective */}
          <section className="space-y-2 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-brand-blue">
              2. Career Summary / Objective
            </h2>
            <textarea
              rows={3}
              value={data.summary}
              onChange={(e) => setData((p) => ({ ...p, summary: e.target.value }))}
              placeholder="Write 2-3 lines about your background, skills, and the role you are seeking..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            />
          </section>

          {/* 3. Education */}
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-brand-blue">
                3. Education
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData((p) => ({
                    ...p,
                    education: [...p.education, { degree: "", institution: "", year: "", score: "" }],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-emerald"
              >
                <Plus className="h-4 w-4" /> Add Row
              </button>
            </div>
            {data.education.map((edu, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">Qualification #{idx + 1}</span>
                  {data.education.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setData((p) => ({
                          ...p,
                          education: p.education.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove education row"
                      className="text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={edu.degree}
                  onChange={(e) => {
                    const next = [...data.education];
                    next[idx].degree = e.target.value;
                    setData((p) => ({ ...p, education: next }));
                  }}
                  placeholder="Degree / Class (e.g. MCA / B.Sc / 12th)"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
                />
                <input
                  type="text"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...data.education];
                    next[idx].institution = e.target.value;
                    setData((p) => ({ ...p, education: next }));
                  }}
                  placeholder="College / School / University Name"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={edu.year}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx].year = e.target.value;
                      setData((p) => ({ ...p, education: next }));
                    }}
                    placeholder="Passing Year (e.g. 2025)"
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={edu.score}
                    onChange={(e) => {
                      const next = [...data.education];
                      next[idx].score = e.target.value;
                      setData((p) => ({ ...p, education: next }));
                    }}
                    placeholder="Score (e.g. 78% or 8.2 CGPA)"
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs"
                  />
                </div>
              </div>
            ))}
          </section>

          {/* 4. Experience / Internships */}
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-brand-blue">
                4. Work Experience / Internships
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData((p) => ({
                    ...p,
                    experience: [
                      ...p.experience,
                      { role: "", organization: "", duration: "", highlights: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-emerald"
              >
                <Plus className="h-4 w-4" /> Add Row
              </button>
            </div>
            {data.experience.map((exp, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">Experience #{idx + 1}</span>
                  {data.experience.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setData((p) => ({
                          ...p,
                          experience: p.experience.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label="Remove experience row"
                      className="text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={exp.role}
                  onChange={(e) => {
                    const next = [...data.experience];
                    next[idx].role = e.target.value;
                    setData((p) => ({ ...p, experience: next }));
                  }}
                  placeholder="Job Title / Intern Role"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={exp.organization}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[idx].organization = e.target.value;
                      setData((p) => ({ ...p, experience: next }));
                    }}
                    placeholder="Company / Organization"
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs"
                  />
                  <input
                    type="text"
                    value={exp.duration}
                    onChange={(e) => {
                      const next = [...data.experience];
                      next[idx].duration = e.target.value;
                      setData((p) => ({ ...p, experience: next }));
                    }}
                    placeholder="Duration (e.g. Jan 2025 - Jun 2025)"
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs"
                  />
                </div>
                <textarea
                  rows={2}
                  value={exp.highlights}
                  onChange={(e) => {
                    const next = [...data.experience];
                    next[idx].highlights = e.target.value;
                    setData((p) => ({ ...p, experience: next }));
                  }}
                  placeholder="Key responsibilities or achievements..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs"
                />
              </div>
            ))}
          </section>

          {/* 5. Projects */}
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-brand-blue">
                5. Projects (Optional)
              </h2>
              <button
                type="button"
                onClick={() =>
                  setData((p) => ({
                    ...p,
                    projects: [...p.projects, { title: "", stack: "", summary: "" }],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-bold text-brand-emerald"
              >
                <Plus className="h-4 w-4" /> Add Project
              </button>
            </div>
            {data.projects.map((proj, idx) => (
              <div key={idx} className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <input
                  type="text"
                  value={proj.title}
                  onChange={(e) => {
                    const next = [...data.projects];
                    next[idx].title = e.target.value;
                    setData((p) => ({ ...p, projects: next }));
                  }}
                  placeholder="Project Title"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
                />
                <input
                  type="text"
                  value={proj.stack}
                  onChange={(e) => {
                    const next = [...data.projects];
                    next[idx].stack = e.target.value;
                    setData((p) => ({ ...p, projects: next }));
                  }}
                  placeholder="Tools / Technologies Used"
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs"
                />
                <textarea
                  rows={2}
                  value={proj.summary}
                  onChange={(e) => {
                    const next = [...data.projects];
                    next[idx].summary = e.target.value;
                    setData((p) => ({ ...p, projects: next }));
                  }}
                  placeholder="What did you build and achieve?"
                  className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs"
                />
              </div>
            ))}
          </section>

          {/* 6. Skills, Certifications, Languages & Declaration */}
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-brand-blue">
              6. Skills, Certifications &amp; Declaration
            </h2>
            <input
              type="text"
              value={data.technicalSkills}
              onChange={(e) => setData((p) => ({ ...p, technicalSkills: e.target.value }))}
              placeholder="Technical Skills (comma-separated, e.g. MS Excel, Tally, Python)"
              className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 text-xs"
            />
            <input
              type="text"
              value={data.softSkills}
              onChange={(e) => setData((p) => ({ ...p, softSkills: e.target.value }))}
              placeholder="Soft Skills (e.g. Communication, Teamwork, Time Management)"
              className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 text-xs"
            />
            <textarea
              rows={2}
              value={data.certifications}
              onChange={(e) => setData((p) => ({ ...p, certifications: e.target.value }))}
              placeholder="Certifications / Achievements (one per line)"
              className="w-full rounded-xl border border-slate-300 p-3 text-xs"
            />
            <input
              type="text"
              value={data.languages}
              onChange={(e) => setData((p) => ({ ...p, languages: e.target.value }))}
              placeholder="Languages Known (e.g. Hindi, English)"
              className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 text-xs"
            />
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={data.declaration}
                onChange={(e) => setData((p) => ({ ...p, declaration: e.target.value }))}
                placeholder="Declaration statement (Optional)"
                className="min-h-[42px] rounded-xl border border-slate-300 px-3 text-xs sm:col-span-2"
              />
              <input
                type="text"
                value={data.place}
                onChange={(e) => setData((p) => ({ ...p, place: e.target.value }))}
                placeholder="Place (Optional)"
                className="min-h-[42px] rounded-xl border border-slate-300 px-3 text-xs"
              />
            </div>
          </section>
        </div>

        {/* Right Live A4 Preview Sheet with Subtle Watermarks Only */}
        <div
          className={`xl:col-span-7 ${
            mobileTab === "preview" ? "block" : "hidden xl:block"
          } print:block`}
        >
          <div className="sticky top-20 rounded-2xl border border-slate-300 bg-white shadow-md print:border-0 print:shadow-none">
            {data.template === "modern-sidebar" ? (
              <div className="grid min-h-[780px] grid-cols-1 overflow-hidden rounded-2xl sm:grid-cols-12 print:grid-cols-12 print:rounded-none">
                {/* Sidebar */}
                <aside className="bg-brand-blue p-6 text-white sm:col-span-4 print:col-span-4">
                  {data.photoDataUrl ? (
                    <div className="mb-4 flex justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.photoDataUrl}
                        alt="Applicant"
                        className="h-28 w-24 rounded-xl border-2 border-white object-cover"
                      />
                    </div>
                  ) : (
                    !hideWatermarksOnScreen && (
                      <div className="mb-4 flex h-24 items-center justify-center rounded-xl border border-dashed border-blue-300/60 text-center text-[11px] text-blue-200 print:hidden">
                        [Optional Photo]
                      </div>
                    )
                  )}

                  <h3 className="border-b border-blue-400/40 pb-1 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                    Contact
                  </h3>
                  <div className="mt-2 space-y-1.5 text-xs text-blue-50">
                    <div>
                      {data.phone || (!hideWatermarksOnScreen && <span className="italic text-blue-200/70 print:hidden">[Mobile Number]</span>)}
                    </div>
                    <div className="break-all">
                      {data.email || (!hideWatermarksOnScreen && <span className="italic text-blue-200/70 print:hidden">[Email Address]</span>)}
                    </div>
                    <div>
                      {data.location || (!hideWatermarksOnScreen && <span className="italic text-blue-200/70 print:hidden">[City, State]</span>)}
                    </div>
                    {data.linkUrl && <div className="break-all text-emerald-200">{data.linkUrl}</div>}
                  </div>

                  {(data.technicalSkills || !hideWatermarksOnScreen) && (
                    <div className="mt-6">
                      <h3 className="border-b border-blue-400/40 pb-1 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                        Technical Skills
                      </h3>
                      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
                        {data.technicalSkills ? (
                          data.technicalSkills
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .map((skill) => (
                              <span key={skill} className="rounded bg-white/15 px-2 py-0.5">
                                {skill}
                              </span>
                            ))
                        ) : (
                          !hideWatermarksOnScreen && (
                            <span className="italic text-blue-200/70 print:hidden">
                              [Your Technical Skills]
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {(data.softSkills || !hideWatermarksOnScreen) && (
                    <div className="mt-6">
                      <h3 className="border-b border-blue-400/40 pb-1 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                        Strengths
                      </h3>
                      <p className="mt-2 text-xs text-blue-50">
                        {data.softSkills ||
                          (!hideWatermarksOnScreen && (
                            <span className="italic text-blue-200/70 print:hidden">
                              [Soft Skills]
                            </span>
                          ))}
                      </p>
                    </div>
                  )}

                  {(data.languages || !hideWatermarksOnScreen) && (
                    <div className="mt-6">
                      <h3 className="border-b border-blue-400/40 pb-1 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                        Languages
                      </h3>
                      <p className="mt-2 text-xs text-blue-50">
                        {data.languages ||
                          (!hideWatermarksOnScreen && (
                            <span className="italic text-blue-200/70 print:hidden">
                              [Languages Known]
                            </span>
                          ))}
                      </p>
                    </div>
                  )}
                </aside>

                {/* Main Column */}
                <div className="space-y-5 p-6 sm:col-span-8 print:col-span-8">
                  <header className="border-b-2 border-brand-emerald pb-3">
                    <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                      {hideWatermarksOnScreen ? (
                        data.fullName
                      ) : (
                        <WatermarkText value={data.fullName} watermark="YOUR FULL NAME" />
                      )}
                    </h2>
                    <p className="mt-0.5 text-sm font-bold text-brand-emerald">
                      {hideWatermarksOnScreen ? (
                        data.headline
                      ) : (
                        <WatermarkText value={data.headline} watermark="Target Job Title / Role" />
                      )}
                    </p>
                  </header>

                  <MainResumeSections
                    data={data}
                    hasEducation={hasEducation}
                    hasExperience={hasExperience}
                    hasProjects={hasProjects}
                    hideWatermarks={hideWatermarksOnScreen}
                  />
                </div>
              </div>
            ) : (
              <div className="min-h-[780px] space-y-5 p-8">
                <header
                  className={`pb-4 ${
                    data.template === "minimal-emerald"
                      ? "border-b-2 border-brand-emerald text-center"
                      : "border-b-2 border-brand-blue"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className={data.template === "minimal-emerald" ? "w-full" : ""}>
                      <h2 className="text-2xl font-extrabold text-slate-900">
                        {hideWatermarksOnScreen ? (
                          data.fullName
                        ) : (
                          <WatermarkText value={data.fullName} watermark="YOUR FULL NAME" />
                        )}
                      </h2>
                      <p className="text-sm font-bold text-brand-blue">
                        {hideWatermarksOnScreen ? (
                          data.headline
                        ) : (
                          <WatermarkText value={data.headline} watermark="Target Job Title" />
                        )}
                      </p>
                      <p className="mt-1.5 text-xs text-slate-700">
                        {[data.location, data.phone, data.email, data.linkUrl]
                          .filter(Boolean)
                          .join("  •  ") ||
                          (!hideWatermarksOnScreen && (
                            <span className="italic text-slate-400 print:hidden">
                              [City, State • Mobile Number • Email Address]
                            </span>
                          ))}
                      </p>
                    </div>
                    {data.photoDataUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={data.photoDataUrl}
                        alt="Applicant"
                        className="h-24 w-20 rounded-lg border border-slate-300 object-cover"
                      />
                    )}
                  </div>
                </header>

                <MainResumeSections
                  data={data}
                  hasEducation={hasEducation}
                  hasExperience={hasExperience}
                  hasProjects={hasProjects}
                  hideWatermarks={hideWatermarksOnScreen}
                />

                {(data.technicalSkills || data.softSkills || data.languages || !hideWatermarksOnScreen) && (
                  <section>
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">
                      Skills &amp; Languages
                    </h3>
                    <p className="mt-1 text-xs text-slate-800">
                      {data.technicalSkills ||
                        (!hideWatermarksOnScreen && (
                          <span className="italic text-slate-400 print:hidden">
                            [Technical Skills]
                          </span>
                        ))}
                      {data.softSkills ? ` • ${data.softSkills}` : ""}
                      {data.languages ? ` • Languages: ${data.languages}` : ""}
                    </p>
                  </section>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MainResumeSections({
  data,
  hasEducation,
  hasExperience,
  hasProjects,
  hideWatermarks,
}: {
  data: ResumeState;
  hasEducation: boolean;
  hasExperience: boolean;
  hasProjects: boolean;
  hideWatermarks: boolean;
}) {
  return (
    <>
      {(data.summary || !hideWatermarks) && (
        <section>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">
            Career Objective
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-800">
            {hideWatermarks ? (
              data.summary
            ) : (
              <WatermarkText
                value={data.summary}
                watermark="Your career summary & key strengths will appear here"
              />
            )}
          </p>
        </section>
      )}

      {(hasExperience || !hideWatermarks) && (
        <section>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">
            Experience / Internships
          </h3>
          {hasExperience ? (
            <div className="mt-1.5 space-y-2.5">
              {data.experience
                .filter((e) => e.role || e.organization)
                .map((exp, i) => (
                  <div key={i} className="text-xs">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>
                        {exp.role}
                        {exp.organization ? ` — ${exp.organization}` : ""}
                      </span>
                      <span className="text-slate-600">{exp.duration}</span>
                    </div>
                    {exp.highlights && <p className="mt-0.5 text-slate-700">{exp.highlights}</p>}
                  </div>
                ))}
            </div>
          ) : (
            !hideWatermarks && (
              <p className="mt-1 text-xs italic text-slate-400 print:hidden">
                [Work Experience or Internship entries will appear here]
              </p>
            )
          )}
        </section>
      )}

      {(hasEducation || !hideWatermarks) && (
        <section>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">
            Education
          </h3>
          {hasEducation ? (
            <ul className="mt-1.5 space-y-1.5 text-xs">
              {data.education
                .filter((e) => e.degree || e.institution)
                .map((edu, i) => (
                  <li key={i} className="flex justify-between gap-2">
                    <span>
                      <strong className="text-slate-900">{edu.degree}</strong>
                      {edu.institution ? ` — ${edu.institution}` : ""}
                    </span>
                    <span className="shrink-0 font-semibold text-slate-700">
                      {[edu.year, edu.score].filter(Boolean).join(" • ")}
                    </span>
                  </li>
                ))}
            </ul>
          ) : (
            !hideWatermarks && (
              <p className="mt-1 text-xs italic text-slate-400 print:hidden">
                [Degree / 12th / 10th, Institution, Passing Year &amp; Percentage/CGPA]
              </p>
            )
          )}
        </section>
      )}

      {(hasProjects || !hideWatermarks) && (
        <section>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">
            Projects
          </h3>
          {hasProjects ? (
            <div className="mt-1.5 space-y-2 text-xs">
              {data.projects
                .filter((p) => p.title || p.summary)
                .map((proj, i) => (
                  <div key={i}>
                    <div className="font-bold text-slate-900">
                      {proj.title}
                      {proj.stack ? ` (${proj.stack})` : ""}
                    </div>
                    {proj.summary && <p className="text-slate-700">{proj.summary}</p>}
                  </div>
                ))}
            </div>
          ) : (
            !hideWatermarks && (
              <p className="mt-1 text-xs italic text-slate-400 print:hidden">
                [Academic or Practical Projects will appear here]
              </p>
            )
          )}
        </section>
      )}

      {(data.certifications || !hideWatermarks) && (
        <section>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-blue">
            Certifications &amp; Achievements
          </h3>
          {data.certifications ? (
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-slate-800">
              {data.certifications
                .split("\n")
                .filter(Boolean)
                .map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
            </ul>
          ) : (
            !hideWatermarks && (
              <p className="mt-1 text-xs italic text-slate-400 print:hidden">
                [Certificates, Awards or Achievements]
              </p>
            )
          )}
        </section>
      )}

      {(data.declaration || !hideWatermarks) && (
        <section className="border-t border-slate-200 pt-3 text-xs text-slate-700">
          <div className="font-bold text-slate-900">Declaration</div>
          <p className="mt-0.5">
            {hideWatermarks ? (
              data.declaration
            ) : (
              <WatermarkText
                value={data.declaration}
                watermark="Optional declaration statement & signature place"
              />
            )}
          </p>
          {(data.place || data.fullName) && (
            <div className="mt-3 flex justify-between font-semibold text-slate-900">
              <span>{data.place ? `Place: ${data.place}` : ""}</span>
              <span>{data.fullName}</span>
            </div>
          )}
        </section>
      )}
    </>
  );
}
