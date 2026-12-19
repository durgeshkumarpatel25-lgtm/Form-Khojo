export interface ToolMeta {
  slug: string;
  title: string;
  titleHi: string;
  description: string;
  category: "Image" | "PDF" | "Calculator" | "Documents";
  popular?: boolean;
}

export const TOOLS_CATALOG: ToolMeta[] = [
  {
    slug: "photo-resizer",
    title: "Photo Resizer",
    titleHi: "फोटो रिसाइज़र",
    description: "Resize passport photo to SSC, UPSC, Railway pixel dimensions & KB limit in browser.",
    category: "Image",
    popular: true,
  },
  {
    slug: "photo-date-stamper",
    title: "Name & Date on Photo",
    titleHi: "फोटो पर नाम व दिनांक लिखें",
    description: "Add official white strip with Candidate Name & Photo Date required by SSC/Police exams.",
    category: "Image",
    popular: true,
  },
  {
    slug: "photo-sheet-maker",
    title: "Passport Photo Print Sheet",
    titleHi: "पासपोर्ट फोटो प्रिंट शीट (4x6 / A4)",
    description: "Arrange 6, 8, or 12 passport photos on one printable 4x6 or A4 sheet with cut guides.",
    category: "Image",
  },
  {
    slug: "signature-resizer",
    title: "Signature Resizer",
    titleHi: "हस्ताक्षर रिसाइज़र",
    description: "Resize & clean signature image to exam portal pixel and KB requirements.",
    category: "Image",
    popular: true,
  },
  {
    slug: "image-compressor",
    title: "Image Compressor",
    titleHi: "इमेज कंप्रेसर",
    description: "Reduce JPG/PNG/WebP file size locally to meet strict upload limits.",
    category: "Image",
  },
  {
    slug: "jpg-to-pdf",
    title: "JPG to PDF",
    titleHi: "JPG से PDF बनाएं",
    description: "Combine one or multiple mark-sheet/ID photos into a clean A4 PDF locally.",
    category: "PDF",
    popular: true,
  },
  {
    slug: "pdf-compressor",
    title: "PDF Compressor",
    titleHi: "PDF कंप्रेसर",
    description: "Optimize and strip extra metadata from PDF documents locally in your browser.",
    category: "PDF",
  },
  {
    slug: "pdf-merger",
    title: "PDF Merger",
    titleHi: "PDF मर्जर (जोड़ें)",
    description: "Merge multiple PDF certificates into a single ordered PDF file safely.",
    category: "PDF",
  },
  {
    slug: "pdf-splitter",
    title: "PDF Page Extractor / Splitter",
    titleHi: "PDF पेज स्प्लिटर",
    description: "Extract selected pages (e.g. 1-3, 5) from large PDFs locally without uploading.",
    category: "PDF",
  },
  {
    slug: "age-calculator",
    title: "Exam Age Calculator",
    titleHi: "परीक्षा आयु कैलकुलेटर",
    description: "Calculate exact years, months, days on cutoff date with category age relaxation.",
    category: "Calculator",
    popular: true,
  },
  {
    slug: "percentage-calculator",
    title: "Percentage Calculator",
    titleHi: "प्रतिशत कैलकुलेटर",
    description: "Calculate exam percentage from total or subject-wise marks accurately.",
    category: "Calculator",
  },
  {
    slug: "cgpa-converter",
    title: "CGPA Converter",
    titleHi: "CGPA से प्रतिशत कन्वर्टर",
    description: "Convert CGPA to Percentage using CBSE, AICTE, VTU, or custom university formula.",
    category: "Calculator",
  },
  {
    slug: "salary-estimator",
    title: "7th Pay Salary Estimator",
    titleHi: "सरकारी वेतन (7th CPC) अनुमान",
    description: "Estimate Basic Pay, DA, HRA (X/Y/Z city), NPS deduction & approximate in-hand salary.",
    category: "Calculator",
  },
  {
    slug: "loan-emi-calculator",
    title: "Education / Mudra Loan EMI",
    titleHi: "शिक्षा / मुद्रा लोन EMI कैलकुलेटर",
    description: "Calculate monthly EMI and total interest for education loans & MSME Mudra schemes.",
    category: "Calculator",
  },
  {
    slug: "document-checklist",
    title: "Document Checklist Generator",
    titleHi: "दस्तावेज़ चेकलिस्ट जनरेटर",
    description: "Generate printable document checklist for Govt Exams, Schemes, or Scholarships.",
    category: "Documents",
    popular: true,
  },
  {
    slug: "resume-builder",
    title: "Resume Builder",
    titleHi: "रिज्यूमे (CV) बिल्डर",
    description: "Create a clean job-ready resume and save/print to PDF with zero sign-up.",
    category: "Documents",
  },
  {
    slug: "application-letter-generator",
    title: "Application Letter Generator",
    titleHi: "आवेदन पत्र जनरेटर",
    description: "Generate ready-to-print Hindi & English formal application letters.",
    category: "Documents",
  },
  {
    slug: "typing-word-counter",
    title: "Hindi & English Word Counter",
    titleHi: "शब्द एवं अक्षर काउंटर",
    description: "Count words, characters & reading time with form character-limit checks.",
    category: "Documents",
  },
];
