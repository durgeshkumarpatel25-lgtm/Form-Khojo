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
