export interface CitizenGuideArticle {
  slug: string;
  title: string;
  titleHi: string;
  category: "Exam Prep" | "Form Tools" | "Schemes & Safety" | "State Guide";
  readTime: string;
  publishedDate: string;
  summary: string;
  sections: Array<{ heading: string; body: string }>;
  relatedToolSlug?: string;
}

export const CITIZEN_BLOG_GUIDES: CitizenGuideArticle[] = [
  {
    slug: "how-to-resize-photo-signature-exact-kb-govt-forms",
    title: "How to Resize Passport Photo & Signature to Exact KB for SSC, UPSC & State Forms",
    titleHi: "SSC, UPSC और राज्य परीक्षाओं के लिए फोटो व हस्ताक्षर का सही KB साइज कैसे बनाएं",
    category: "Form Tools",
    readTime: "4 min read",
    publishedDate: "2026-12-19",
    summary:
      "Step-by-step guide on pixel dimensions (350×450, 140×60), adding Candidate Name & Date of Photo (DOP), and hitting exact 20 KB–50 KB limits without blurry scans.",
    relatedToolSlug: "photo-resizer",
    sections: [
      {
        heading: "1. Why Portals Reject Photos & Signatures",
        body: "Most Indian recruitment portals (SSC OTR, UPSC, RRB, CG Vyapam) enforce strict pixel bounds (like 350×450 px or 200×230 px) and tight file size windows (20 KB–50 KB for photo, 10 KB–20 KB for signature). Uploading oversized phone camera images or undersized blurry thumbnails triggers immediate upload rejection.",
      },
      {
        heading: "2. How to Hit Exact KB Safely in Your Browser",
        body: "Open FormKhojo Photo Resizer or Name & Date Stamper, pick your exam preset, enter your exact KB requirement (for example 40 KB or 50 KB), and download. Everything runs locally on your phone or PC so your personal photograph is never uploaded to any external server.",
      },
      {
        heading: "3. Preparing Multi-Page Marksheet PDFs in A4",
        body: "When an application asks for a single A4 PDF under 200 KB containing your 10th, 12th, and category certificates, use FormKhojo Image to PDF (Auto A4) to arrange images cleanly onto A4 pages and fit under your portal's KB cap.",
      },
    ],
  },
  {
    slug: "chhattisgarh-cg-vyapam-cgpsc-complete-guide",
    title: "Chhattisgarh Government Jobs & Schemes Guide: CG Vyapam, CGPSC & All 33 Districts",
    titleHi: "छत्तीसगढ़ सरकारी नौकरी व योजना मार्गदर्शन: CG व्यापम, CGPSC और सभी 33 जिले",
    category: "State Guide",
    readTime: "5 min read",
    publishedDate: "2026-12-19",
    summary:
      "Complete citizen handbook covering Chhattisgarh Domicile requirements, CG Vyapam profile registration, fee exemptions, and district-wise opportunities.",
    relatedToolSlug: "document-checklist",
    sections: [
      {
        heading: "1. Official Portals for Chhattisgarh Aspirants",
        body: "All genuine Chhattisgarh state notifications, admit cards, model answer keys, and results are published directly on vyapamcg.cgstate.gov.in (CG Vyapam) and psc.cg.gov.in (CGPSC). Always verify advertisement numbers on the official portal before applying.",
      },
      {
        heading: "2. Documents to Keep Ready",
        body: "Keep your Chhattisgarh Domicile (Niwas) certificate, Caste certificate (where applicable), 10th/12th/Degree marksheets, and a clear white-background photograph resized to portal rules ready before registration windows open.",
      },
      {
        heading: "3. Avoiding Fake Job & Fee Scams",
        body: "Verify state exam fee rules directly on the official CG Vyapam/CGPSC notice. Never pay money to middlemen promising guaranteed selection or early admit cards.",
      },
    ],
  },
  {
    slug: "how-to-check-pm-kisan-nsp-status-without-fraud",
    title: "How Farmers & Students Can Safely Check PM-KISAN & Scholarship Status",
    titleHi: "किसान व छात्र बिना धोखाधड़ी के PM-KISAN और छात्रवृत्ति स्टेटस कैसे जांचें",
    category: "Schemes & Safety",
    readTime: "4 min read",
    publishedDate: "2026-12-19",
    summary:
      "Essential digital safety rules: verify .gov.in URLs, never share OTPs or Aadhaar numbers with unofficial sites, and ensure DBT bank seeding.",
    relatedToolSlug: "application-letter-generator",
    sections: [
      {
        heading: "1. Always Verify the Official .gov.in Domain",
        body: "For PM-KISAN beneficiary status or e-KYC, visit only pmkisan.gov.in. For Central and State student scholarships, use only scholarships.gov.in (NSP) or your official state scholarship portal.",
      },
      {
        heading: "2. Protect Your Aadhaar, Bank PIN & OTP",
        body: "No genuine information portal—including FormKhojo—ever asks for your Aadhaar number, bank password, ATM PIN, or OTP. Only enter official KYC details directly on the verified government website.",
      },
    ],
  },
  {
    slug: "ats-friendly-fresher-resume-guide-india",
    title: "How to Build a Clean ATS-Friendly Resume for Private & Campus Jobs in India",
    titleHi: "प्राइवेट और कैंपस जॉब्स के लिए प्रोफेशनल ATS-Friendly रिज्यूमे कैसे बनाएं",
    category: "Exam Prep",
    readTime: "4 min read",
    publishedDate: "2026-12-19",
    summary:
      "Practical tips on structuring your Career Objective, Education scores, Projects, and Skills for Noida, Bengaluru, Pune, and remote openings.",
    relatedToolSlug: "resume-builder",
    sections: [
      {
        heading: "1. Keep Layout Clean & Scannable",
        body: "Applicant Tracking Systems (ATS) and HR recruiters prefer clear headings (Career Objective, Education, Skills, Experience/Internships, Projects) on a crisp 1-page A4 layout.",
      },
      {
        heading: "2. Quantify Projects & Internships",
        body: "Instead of vague statements, mention specific tools you used (MS Excel, Tally Prime, Python, React, SQL) and measurable work done during internships or college projects.",
      },
    ],
  },
];
