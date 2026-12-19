import { calculateExactAge, getTodayIstDateString } from "@/lib/utils/date";

export interface AgeRelaxationResult {
  category: string;
  relaxationYears: number;
  maxAllowedAge: number;
  eligible: boolean;
}

export class SmartAgeCalculator {
  static evaluate(
    dobStr: string,
    cutoffStr?: string,
    minAge = 18,
    maxAge = 27
  ): {
    age: { years: number; months: number; days: number };
    cutoffDate: string;
    categories: AgeRelaxationResult[];
  } | null {
    const cutoffDate = cutoffStr || getTodayIstDateString();
    const age = calculateExactAge(dobStr, cutoffDate);
    if (!age) return null;

    const rules = [
      { category: "General / EWS", relaxationYears: 0 },
      { category: "OBC (Non-Creamy Layer)", relaxationYears: 3 },
      { category: "SC / ST", relaxationYears: 5 },
      { category: "PwBD (General)", relaxationYears: 10 },
      { category: "PwBD (OBC)", relaxationYears: 13 },
      { category: "PwBD (SC / ST)", relaxationYears: 15 },
    ];

    const categories: AgeRelaxationResult[] = rules.map((r) => {
      const maxAllowedAge = maxAge + r.relaxationYears;
      const eligible =
        age.years >= minAge &&
        (age.years < maxAllowedAge ||
          (age.years === maxAllowedAge && age.months === 0 && age.days === 0));
      return {
        category: r.category,
        relaxationYears: r.relaxationYears,
        maxAllowedAge,
        eligible,
      };
    });

    return { age, cutoffDate, categories };
  }
}

export interface SubjectMarkInput {
  name: string;
  obtained: number;
  max: number;
}

export class SmartMarksCalculator {
  static calculatePercentage(subjects: SubjectMarkInput[]): {
    obtained: number;
    max: number;
    percentage: number;
    division: string;
  } {
    const obtained = subjects.reduce((s, r) => s + Math.max(0, Number(r.obtained) || 0), 0);
    const max = subjects.reduce((s, r) => s + Math.max(0, Number(r.max) || 0), 0);
    const percentage = max > 0 ? Number(((obtained / max) * 100).toFixed(2)) : 0;
    const division =
      percentage >= 60
        ? "First Division"
        : percentage >= 45
          ? "Second Division"
          : percentage >= 33
            ? "Third Division"
            : "Below Passing";
    return { obtained, max, percentage, division };
  }

  static convertCgpaToPercentage(
    cgpa: number,
    formula: "cbse" | "aicte" | "vtu" | "direct10" | "scale4"
  ): number {
    const clean = Math.max(0, Number(cgpa) || 0);
    let pct = 0;
    if (formula === "cbse") pct = clean * 9.5;
    else if (formula === "aicte") pct = (clean - 0.5) * 10;
    else if (formula === "vtu") pct = (clean - 0.75) * 10;
    else if (formula === "scale4") pct = (clean / 4) * 100;
    else pct = clean * 10;
    return Number(Math.max(0, Math.min(100, pct)).toFixed(2));
  }
}

export const PAY_LEVEL_BASICS: Record<number, { label: string; minBasic: number; maxBasic: number }> = {
  1: { label: "Level 1 (Group D / MTS)", minBasic: 18000, maxBasic: 56900 },
  2: { label: "Level 2 (LDC / Constable)", minBasic: 19900, maxBasic: 63200 },
  3: { label: "Level 3 (Technician / Clerk)", minBasic: 21700, maxBasic: 69100 },
  4: { label: "Level 4 (PA / SA / Junior Asst)", minBasic: 25500, maxBasic: 81100 },
  5: { label: "Level 5 (Auditor / Senior Clerk)", minBasic: 29200, maxBasic: 92300 },
  6: { label: "Level 6 (Inspector / SI / JE)", minBasic: 35400, maxBasic: 112400 },
  7: { label: "Level 7 (ASO / Income Tax / AO)", minBasic: 44900, maxBasic: 142400 },
  8: { label: "Level 8 (AAO / Group B Gazetted)", minBasic: 47600, maxBasic: 151100 },
  10: { label: "Level 10 (Group A / UPSC Entry)", minBasic: 56100, maxBasic: 177500 },
};

export class SmartPayMatrixEstimator {
  static estimate(params: {
    basicPay: number;
    daPercent: number;
    cityClass: "X" | "Y" | "Z";
    transportAllowance: number;
    includeNps: boolean;
  }): {
    basicPay: number;
    daAmount: number;
    hraPercent: number;
    hraAmount: number;
    transportAllowance: number;
    grossSalary: number;
    npsDeduction: number;
    estimatedInHand: number;
  } {
    const basicPay = Math.max(0, params.basicPay);
    const daAmount = Math.round((basicPay * Math.max(0, params.daPercent)) / 100);
    const hraPercent = params.cityClass === "X" ? 30 : params.cityClass === "Y" ? 20 : 10;
    const hraAmount = Math.round((basicPay * hraPercent) / 100);
    const ta = Math.max(0, params.transportAllowance);
    const grossSalary = basicPay + daAmount + hraAmount + ta;
    const npsDeduction = params.includeNps ? Math.round((basicPay + daAmount) * 0.1) : 0;
    const estimatedInHand = Math.max(0, grossSalary - npsDeduction);

    return {
      basicPay,
      daAmount,
      hraPercent,
      hraAmount,
      transportAllowance: ta,
      grossSalary,
      npsDeduction,
      estimatedInHand,
    };
  }
}

export class SmartLoanEmiCalculator {
  static calculate(principal: number, annualRatePercent: number, tenureMonths: number): {
    monthlyEmi: number;
    totalPayment: number;
    totalInterest: number;
  } {
    const p = Math.max(0, principal);
    const n = Math.max(1, Math.round(tenureMonths));
    const r = Math.max(0, annualRatePercent) / 12 / 100;

    if (p === 0) return { monthlyEmi: 0, totalPayment: 0, totalInterest: 0 };
    if (r === 0) {
      const emi = Math.round(p / n);
      return { monthlyEmi: emi, totalPayment: p, totalInterest: 0 };
    }

    const factor = Math.pow(1 + r, n);
    const monthlyEmi = Math.round((p * r * factor) / (factor - 1));
    const totalPayment = monthlyEmi * n;
    const totalInterest = Math.max(0, totalPayment - p);
    return { monthlyEmi, totalPayment, totalInterest };
  }
}

export class SmartTextAnalyzer {
  static analyze(text: string): {
    characters: number;
    charactersNoSpaces: number;
    words: number;
    sentences: number;
    lines: number;
    readingTimeSeconds: number;
  } {
    const trimmed = text.trim();
    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s/g, "").length;
    const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
    const sentences = trimmed ? trimmed.split(/[.!?।]+/).filter((s) => s.trim().length > 0).length : 0;
    const lines = text ? text.split(/\r?\n/).length : 0;
    const readingTimeSeconds = Math.ceil((words / 180) * 60);
    return {
      characters,
      charactersNoSpaces,
      words,
      sentences,
      lines,
      readingTimeSeconds,
    };
  }

  static parsePageRanges(rangeSpec: string, totalPages: number): number[] {
    const indices = new Set<number>();
    const parts = rangeSpec
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    for (const part of parts) {
      const dash = part.match(/^(\d+)\s*-\s*(\d+)$/);
      if (dash) {
        const start = Math.max(1, Number(dash[1]));
        const end = Math.min(totalPages, Number(dash[2]));
        for (let p = start; p <= end; p++) indices.add(p - 1);
      } else if (/^\d+$/.test(part)) {
        const pageNum = Number(part);
        if (pageNum >= 1 && pageNum <= totalPages) indices.add(pageNum - 1);
      }
    }
    return Array.from(indices).sort((a, b) => a - b);
  }
}

export class SmartExamScoreCalculator {
  static evaluate(params: {
    totalQuestions: number;
    correct: number;
    wrong: number;
    marksPerCorrect: number;
    negativePenaltyFraction: number;
  }): {
    attempted: number;
    unattempted: number;
    positiveMarks: number;
    negativeMarks: number;
    netScore: number;
    maxScore: number;
    percentage: number;
    accuracyPercent: number;
  } {
    const total = Math.max(1, Math.round(params.totalQuestions));
    const correct = Math.max(0, Math.min(total, Math.round(params.correct)));
    const wrong = Math.max(0, Math.min(total - correct, Math.round(params.wrong)));
    const attempted = correct + wrong;
    const unattempted = Math.max(0, total - attempted);
    const marksPerQ = Math.max(0, params.marksPerCorrect);
    const penalty = marksPerQ * Math.max(0, params.negativePenaltyFraction);

    const positiveMarks = Number((correct * marksPerQ).toFixed(2));
    const negativeMarks = Number((wrong * penalty).toFixed(2));
    const netScore = Number((positiveMarks - negativeMarks).toFixed(2));
    const maxScore = Number((total * marksPerQ).toFixed(2));
    const percentage = maxScore > 0 ? Number(((netScore / maxScore) * 100).toFixed(2)) : 0;
    const accuracyPercent = attempted > 0 ? Number(((correct / attempted) * 100).toFixed(2)) : 0;

    return {
      attempted,
      unattempted,
      positiveMarks,
      negativeMarks,
      netScore,
      maxScore,
      percentage,
      accuracyPercent,
    };
  }
}

const ONES_EN = [
  "",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
];
const TENS_EN = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function twoDigitsEn(n: number): string {
  if (n < 20) return ONES_EN[n];
  return `${TENS_EN[Math.floor(n / 10)]}${n % 10 ? ` ${ONES_EN[n % 10]}` : ""}`.trim();
}

function threeDigitsEn(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return `${h ? `${ONES_EN[h]} Hundred` : ""}${h && rem ? " " : ""}${rem ? twoDigitsEn(rem) : ""}`.trim();
}

export class SmartIndianNumberFormatter {
  static formatIndianCurrency(amount: number): string {
    const clean = Math.max(0, Math.floor(amount));
    return `₹${clean.toLocaleString("en-IN")}`;
  }

  static toIndianWordsEn(amount: number): string {
    const n = Math.max(0, Math.floor(amount));
    if (n === 0) return "Zero Rupees Only";
    const crore = Math.floor(n / 10_000_000);
    const lakh = Math.floor((n % 10_000_000) / 100_000);
    const thousand = Math.floor((n % 100_000) / 1000);
    const rest = n % 1000;

    const parts: string[] = [];
    if (crore > 0) parts.push(`${this.toRawWordsEn(crore)} Crore`);
    if (lakh > 0) parts.push(`${twoDigitsEn(lakh)} Lakh`);
    if (thousand > 0) parts.push(`${twoDigitsEn(thousand)} Thousand`);
    if (rest > 0) parts.push(threeDigitsEn(rest));
    return `${parts.join(" ")} Rupees Only`;
  }

  private static toRawWordsEn(n: number): string {
    if (n < 100) return twoDigitsEn(n);
    if (n < 1000) return threeDigitsEn(n);
    const thousand = Math.floor(n / 1000);
    const rem = n % 1000;
    return `${twoDigitsEn(thousand)} Thousand${rem ? ` ${threeDigitsEn(rem)}` : ""}`;
  }
}
