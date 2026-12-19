import { describe, expect, it } from "vitest";
import {
  PAY_LEVEL_BASICS,
  SmartAgeCalculator,
  SmartExamScoreCalculator,
  SmartIndianNumberFormatter,
  SmartLoanEmiCalculator,
  SmartMarksCalculator,
  SmartPayMatrixEstimator,
  SmartTextAnalyzer,
} from "@/lib/tools/calculators";
import { TOOLS_CATALOG } from "@/lib/tools/catalog";

describe("Smart Tool Classes & Catalog", () => {
  it("exposes 22 unique tools with valid categories and slugs", () => {
    expect(TOOLS_CATALOG.length).toBe(22);
    const slugs = new Set(TOOLS_CATALOG.map((t) => t.slug));
    expect(slugs.size).toBe(22);
  });

  it("evaluates SmartAgeCalculator with category relaxation rules", () => {
    const res = SmartAgeCalculator.evaluate("1997-01-01", "2026-12-19", 18, 27);
    expect(res).not.toBeNull();
    expect(res?.age.years).toBe(29);
    const general = res?.categories.find((c) => c.category.includes("General"));
    const obc = res?.categories.find((c) => c.category.includes("OBC"));
    expect(general?.eligible).toBe(false);
    expect(obc?.eligible).toBe(true);
  });

  it("computes percentage and CGPA conversions via SmartMarksCalculator", () => {
    const marks = SmartMarksCalculator.calculatePercentage([
      { name: "Maths", obtained: 90, max: 100 },
      { name: "Science", obtained: 80, max: 100 },
    ]);
    expect(marks.percentage).toBe(85);
    expect(marks.division).toBe("First Division");
    expect(SmartMarksCalculator.convertCgpaToPercentage(8.0, "cbse")).toBe(76);
    expect(SmartMarksCalculator.convertCgpaToPercentage(8.0, "aicte")).toBe(75);
  });

  it("estimates 7th CPC salary accurately via SmartPayMatrixEstimator", () => {
    const est = SmartPayMatrixEstimator.estimate({
      basicPay: PAY_LEVEL_BASICS[7].minBasic,
      daPercent: 50,
      cityClass: "X",
      transportAllowance: 3600,
      includeNps: true,
    });
    expect(est.daAmount).toBe(22450);
    expect(est.hraAmount).toBe(13470);
    expect(est.grossSalary).toBe(84420);
    expect(est.npsDeduction).toBe(6735);
    expect(est.estimatedInHand).toBe(77685);
  });

  it("calculates loan EMI and zero-interest edge case via SmartLoanEmiCalculator", () => {
    const zeroInt = SmartLoanEmiCalculator.calculate(120000, 0, 12);
    expect(zeroInt.monthlyEmi).toBe(10000);
    expect(zeroInt.totalInterest).toBe(0);

    const standard = SmartLoanEmiCalculator.calculate(400000, 9, 60);
    expect(standard.monthlyEmi).toBeGreaterThan(8000);
    expect(standard.totalPayment).toBeGreaterThan(400000);
  });

  it("analyzes Hindi/English text and parses PDF page ranges via SmartTextAnalyzer", () => {
    const stats = SmartTextAnalyzer.analyze("नमस्ते भारत। FormKhojo helps citizens!");
    expect(stats.words).toBe(5);
    expect(stats.sentences).toBe(2);

    const pages = SmartTextAnalyzer.parsePageRanges("1-3, 5, 99", 6);
    expect(pages).toEqual([0, 1, 2, 4]);
  });

  it("calculates negative marking net score & accuracy via SmartExamScoreCalculator", () => {
    const res = SmartExamScoreCalculator.evaluate({
      totalQuestions: 100,
      correct: 80,
      wrong: 12,
      marksPerCorrect: 2,
      negativePenaltyFraction: 0.25,
    });
    expect(res.positiveMarks).toBe(160);
    expect(res.negativeMarks).toBe(6);
    expect(res.netScore).toBe(154);
    expect(res.accuracyPercent).toBe(86.96);
  });

  it("formats Indian INR Lakh/Crore amounts in words via SmartIndianNumberFormatter", () => {
    expect(SmartIndianNumberFormatter.formatIndianCurrency(125450)).toBe("₹1,25,450");
    expect(SmartIndianNumberFormatter.toIndianWordsEn(125450)).toBe(
      "One Lakh Twenty Five Thousand Four Hundred Fifty Rupees Only"
    );
  });
});
