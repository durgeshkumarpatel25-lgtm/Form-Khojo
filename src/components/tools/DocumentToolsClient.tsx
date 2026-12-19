"use client";

import React, { useMemo, useState } from "react";
import { CheckSquare, Copy, Printer } from "lucide-react";
import { ResumeBuilderClient } from "@/components/tools/ResumeBuilderClient";
import { SmartTextAnalyzer } from "@/lib/tools/calculators";

type DocToolMode =
  | "document-checklist"
  | "resume-builder"
  | "application-letter-generator"
  | "typing-word-counter"
  | "biodata-generator";

export function DocumentToolsClient({ mode }: { mode: DocToolMode }) {
  if (mode === "document-checklist") return <DocumentChecklistTool />;
  if (mode === "resume-builder") return <ResumeBuilderClient />;
  if (mode === "typing-word-counter") return <WordCounterTool />;
  if (mode === "biodata-generator") return <BiodataGeneratorTool />;
  return <ApplicationLetterTool />;
}

const CHECKLIST_TEMPLATES: Record<string, string[]> = {
  "Central Govt Exam (SSC / UPSC / RRB)": [
    "Recent Passport Size Color Photograph (light background)",
    "Signature on Plain White Paper (Black/Blue Ink)",
    "10th Class Marksheet & Certificate (DOB proof)",
    "12th / Graduation / Diploma Marksheets",
    "Valid Photo ID (Voter ID / PAN / Driving License / Aadhaar)",
    "Caste / EWS / PwBD Certificate (Central Format, latest financial year)",
    "Active Mobile Number & Personal Email ID for OTR",
  ],
  "Post-Matric Scholarship (NSP / State)": [
    "Previous Year Passing Marksheet",
    "Institute Bonafide Student Certificate",
    "Current Year Tuition Fee Receipt",
    "Family Annual Income Certificate (Tehsildar / Competent Authority)",
    "Caste & Domicile (Residence) Certificate",
    "Bank Account Passbook (NPCI / DBT Seeded)",
  ],
  "State Welfare / Farmer Scheme": [
    "Residence Proof / Ration Card / Domicile Certificate",
    "Age Proof (Voter ID / Birth Certificate / 10th Marksheet)",
    "Bank Passbook (Active DBT-enabled account)",
    "Land Records / Khasra-Khatauni (for Farmer Schemes)",
    "Passport Photo & Mobile Number",
  ],
  "College / University Admission": [
    "10th & 12th Original Marksheets",
    "Transfer Certificate (TC) & Migration Certificate",
    "Character Certificate from Last Institution",
    "Entrance Score Card / Allotment Letter",
    "Gap Certificate (if applicable)",
  ],
};

function DocumentChecklistTool() {
  const [selectedType, setSelectedType] = useState<string>(Object.keys(CHECKLIST_TEMPLATES)[0]);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const items = CHECKLIST_TEMPLATES[selectedType] || [];

  return (
    <div className="space-y-5">
      <div className="no-print">
        <label className="block text-sm font-bold text-slate-800">Select Application Type</label>
        <select
          value={selectedType}
          onChange={(e) => {
            setSelectedType(e.target.value);
            setChecked({});
          }}
          className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
        >
          {Object.keys(CHECKLIST_TEMPLATES).map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-extrabold text-brand-blue">{selectedType}</h2>
        <ul className="mt-4 space-y-3">
          {items.map((doc) => (
            <li key={doc}>
              <label className="flex cursor-pointer items-start gap-3 text-sm sm:text-base">
                <input
                  type="checkbox"
                  checked={Boolean(checked[doc])}
                  onChange={() => setChecked((prev) => ({ ...prev, [doc]: !prev[doc] }))}
                  className="mt-1 h-5 w-5 accent-brand-emerald"
                />
                <span className={checked[doc] ? "line-through text-slate-400" : "text-slate-900"}>
                  {doc}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="button"
        onClick={() => window.print()}
        className="no-print inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white hover:bg-brand-blue-dark"
      >
        <Printer className="h-5 w-5" /> Print / Save Checklist as PDF
      </button>
    </div>
  );
}

function ApplicationLetterTool() {
  const [template, setTemplate] = useState<"job_en" | "scholarship_hi" | "income_cert_hi">("job_en");
  const [applicantName, setApplicantName] = useState("Priya Verma");
  const [recipient, setRecipient] = useState("The Principal / Nodal Officer");
  const [subjectInfo, setSubjectInfo] = useState("Post-Matric Scholarship Application");
  const [copied, setCopied] = useState(false);

  const generated =
    template === "job_en"
      ? `To,\n${recipient}\n\nSubject: Application for ${subjectInfo}\n\nRespected Sir/Madam,\n\nWith due respect, I, ${applicantName}, wish to apply for ${subjectInfo}. I fulfill the required educational qualification and age criteria mentioned in the official notice. All required self-attested documents are enclosed for your kind consideration.\n\nThanking you.\n\nYours sincerely,\n${applicantName}`
      : template === "scholarship_hi"
        ? `सेवा में,\n${recipient}\n\nविषय: ${subjectInfo} हेतु आवेदन पत्र।\n\nमहोदय/महोदया,\n\nसविनय निवेदन है कि मैं ${applicantName}, आपके संस्थान/कार्यालय में नियमित छात्र/छात्रा हूँ। पारिवारिक आय सीमित होने के कारण मुझे छात्रवृत्ति की आवश्यकता है। अतः आवश्यक दस्तावेज़ों के साथ मेरा आवेदन स्वीकार करने की कृपा करें।\n\nसधन्यवाद।\n\nप्रार्थी,\n${applicantName}`
        : `सेवा में,\nतहसीलदार महोदय,\n\nविषय: आय / निवास प्रमाणपत्र बनवाने हेतु आवेदन।\n\nमहोदय,\n\nसविनय निवेदन है कि मैं ${applicantName}, निवासी संबंधित ग्राम/वार्ड, मुझे ${subjectInfo} के लिए प्रमाणपत्र की आवश्यकता है। संलग्न दस्तावेज़ों के आधार पर प्रमाणपत्र जारी करने की कृपा करें।\n\nप्रार्थी,\n${applicantName}`;

  async function copyLetter() {
    await navigator.clipboard.writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="space-y-5">
      <div className="no-print grid grid-cols-1 gap-3 sm:grid-cols-2">
        <select
          value={template}
          onChange={(e) =>
            setTemplate(e.target.value as "job_en" | "scholarship_hi" | "income_cert_hi")
          }
          className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
        >
          <option value="job_en">Job Application Letter (English)</option>
          <option value="scholarship_hi">छात्रवृत्ति आवेदन पत्र (हिन्दी)</option>
          <option value="income_cert_hi">आय / निवास प्रमाणपत्र आवेदन (हिन्दी)</option>
        </select>

        <input
          type="text"
          value={applicantName}
          onChange={(e) => setApplicantName(e.target.value)}
          placeholder="Your Name"
          className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
        />
        <input
          type="text"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="Recipient Designation"
          className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
        />
        <input
          type="text"
          value={subjectInfo}
          onChange={(e) => setSubjectInfo(e.target.value)}
          placeholder="Subject / Post / Purpose"
          className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
        />
      </div>

      <pre className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-white p-6 font-sans text-sm leading-relaxed text-slate-900">
        {generated}
      </pre>

      <div className="no-print flex flex-wrap gap-3">
        <button
          type="button"
          onClick={copyLetter}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-emerald px-5 text-sm font-bold text-white"
        >
          {copied ? <CheckSquare className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Copied!" : "Copy Letter"}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand-blue px-5 text-sm font-bold text-white"
        >
          <Printer className="h-4 w-4" /> Print / Save PDF
        </button>
      </div>
    </div>
  );
}

function WordCounterTool() {
  const [text, setText] = useState("");
  const [charLimit, setCharLimit] = useState(500);
  const stats = useMemo(() => SmartTextAnalyzer.analyze(text), [text]);
  const overLimit = charLimit > 0 && stats.characters > charLimit;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="text-sm font-bold text-slate-800">
          Paste Hindi or English Statement / Essay / Form Answer
        </label>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span>Max Character Limit:</span>
          <input
            type="number"
            min={10}
            value={charLimit}
            onChange={(e) => setCharLimit(Number(e.target.value))}
            className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-sm"
          />
        </div>
      </div>

      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type or paste text here..."
        className={`w-full rounded-2xl border p-4 text-sm ${
          overLimit ? "border-rose-500 bg-rose-50/40" : "border-slate-300 bg-white"
        }`}
      />

      {overLimit && (
        <p className="text-sm font-bold text-rose-700">
          Exceeds form character limit by {stats.characters - charLimit} characters!
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatBox label="Words" value={stats.words} />
        <StatBox label="Characters" value={stats.characters} />
        <StatBox label="No Spaces" value={stats.charactersNoSpaces} />
        <StatBox label="Sentences" value={stats.sentences} />
        <StatBox label="Lines" value={stats.lines} />
        <StatBox label="Read Time" value={`${stats.readingTimeSeconds}s`} />
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setText((t) => t.replace(/\s+/g, " ").trim())}
          className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-800 hover:bg-slate-50"
        >
          Remove Extra Spaces
        </button>
        <button
          type="button"
          onClick={() => setText("")}
          className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-rose-700 hover:bg-rose-50"
        >
          Clear Text
        </button>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
      <div className="text-xs font-semibold text-slate-600">{label}</div>
      <div className="mt-0.5 text-lg font-extrabold text-brand-blue">{value}</div>
    </div>
  );
}

function BiodataGeneratorTool() {
  const [name, setName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [category, setCategory] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [education, setEducation] = useState("");
  const [languages, setLanguages] = useState("");

  const rows = [
    ["Full Name", name, "Your Full Name"],
    ["Father's / Guardian's Name", fatherName, "Father's / Guardian's Name"],
    ["Date of Birth", dob, "DD-MM-YYYY"],
    ["Gender", gender, "Male / Female / Other"],
    ["Category", category, "General / OBC / SC / ST / EWS"],
    ["Mobile Number", phone, "+91 Mobile Number"],
    ["Email Address", email, "Email Address"],
    ["Address", address, "Village/Ward, Post, District, State, PIN"],
    ["Educational Qualification", education, "Highest Qualification & Board/University"],
    ["Languages Known", languages, "Hindi, English, Regional"],
  ] as const;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="no-print space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <h2 className="text-sm font-extrabold uppercase text-brand-blue">Enter Bio-Data Fields</h2>
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm" />
        <input type="text" value={fatherName} onChange={(e) => setFatherName(e.target.value)} placeholder="Father's / Guardian's Name" className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm" />
        <div className="grid grid-cols-2 gap-2">
          <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm" />
          <input type="text" value={gender} onChange={(e) => setGender(e.target.value)} placeholder="Gender" className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm" />
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number" className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm" />
        </div>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm" />
        <textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full Permanent Address" className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm" />
        <input type="text" value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Educational Qualification" className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm" />
        <input type="text" value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="Languages Known" className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm" />
        <button type="button" onClick={() => window.print()} className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-brand-emerald font-bold text-white">
          <Printer className="h-4 w-4" /> Print / Save A4 Bio-Data PDF
        </button>
      </div>

      <article className="rounded-2xl border border-slate-300 bg-white p-8 shadow-sm">
        <h2 className="border-b-2 border-brand-blue pb-2 text-center text-xl font-extrabold uppercase tracking-widest text-brand-blue">
          Bio-Data
        </h2>
        <dl className="mt-5 divide-y divide-slate-100 text-sm">
          {rows.map(([label, val, watermark]) => (
            <div key={label} className="grid grid-cols-12 gap-2 py-2.5">
              <dt className="col-span-5 font-bold text-slate-700">{label}</dt>
              <dd className="col-span-7 text-slate-900">
                {val ? (
                  val
                ) : (
                  <span className="italic text-slate-400 print:hidden">[{watermark}]</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </article>
    </div>
  );
}
