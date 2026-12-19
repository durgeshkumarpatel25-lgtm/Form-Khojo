"use client";

import React, { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  PAY_LEVEL_BASICS,
  SmartAgeCalculator,
  SmartExamScoreCalculator,
  SmartIndianNumberFormatter,
  SmartLoanEmiCalculator,
  SmartMarksCalculator,
  SmartPayMatrixEstimator,
} from "@/lib/tools/calculators";
import { getTodayIstDateString } from "@/lib/utils/date";

type CalcMode =
  | "age-calculator"
  | "percentage-calculator"
  | "cgpa-converter"
  | "salary-estimator"
  | "loan-emi-calculator"
  | "cutoff-percentile-calculator"
  | "number-to-words-inr";

export function CalculatorToolsClient({ mode }: { mode: CalcMode }) {
  if (mode === "age-calculator") return <AgeCalculator />;
  if (mode === "percentage-calculator") return <PercentageCalculator />;
  if (mode === "cgpa-converter") return <CgpaConverter />;
  if (mode === "salary-estimator") return <SalaryEstimator />;
  if (mode === "cutoff-percentile-calculator") return <ExamScoreCalculator />;
  if (mode === "number-to-words-inr") return <NumberToWordsTool />;
  return <LoanEmiCalculator />;
}

function AgeCalculator() {
  const [dob, setDob] = useState("2002-05-15");
  const [cutoffDate, setCutoffDate] = useState(getTodayIstDateString());
  const [minRequired, setMinRequired] = useState(18);
  const [maxRequired, setMaxRequired] = useState(27);

  const result = useMemo(
    () => SmartAgeCalculator.evaluate(dob, cutoffDate, minRequired, maxRequired),
    [dob, cutoffDate, minRequired, maxRequired]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-bold text-slate-800">
            Date of Birth (जन्म तिथि)
          </label>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3 text-base"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-800">
            Age As On Cutoff Date (Asia/Kolkata)
          </label>
          <input
            type="date"
            value={cutoffDate}
            onChange={(e) => setCutoffDate(e.target.value)}
            className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3 text-base"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Notification Min Age</label>
          <input
            type="number"
            value={minRequired}
            onChange={(e) => setMinRequired(Number(e.target.value))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Notification Max Age (UR)</label>
          <input
            type="number"
            value={maxRequired}
            onChange={(e) => setMaxRequired(Number(e.target.value))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
      </div>

      {result ? (
        <div className="rounded-2xl border border-brand-blue/30 bg-brand-blue-light p-5 sm:p-6">
          <div className="text-sm font-semibold text-brand-blue">
            Exact Age on {result.cutoffDate}
          </div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {result.age.years} Years, {result.age.months} Months, {result.age.days} Days
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-blue-200 text-xs uppercase text-slate-700">
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Relaxation</th>
                  <th className="py-2 pr-4">Max Age</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-100">
                {result.categories.map((c) => (
                  <tr key={c.category}>
                    <td className="py-2 pr-4 font-semibold">{c.category}</td>
                    <td className="py-2 pr-4">+{c.relaxationYears} yrs</td>
                    <td className="py-2 pr-4">{c.maxAllowedAge} yrs</td>
                    <td
                      className={`py-2 font-bold ${
                        c.eligible ? "text-brand-emerald" : "text-rose-700"
                      }`}
                    >
                      {c.eligible ? "Within Limit" : "Outside Limit"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <p className="text-sm font-semibold text-red-700">
          Cutoff date must be on or after your Date of Birth.
        </p>
      )}
    </div>
  );
}

function PercentageCalculator() {
  const [subjects, setSubjects] = useState([
    { name: "Hindi / English", obtained: 78, max: 100 },
    { name: "Mathematics", obtained: 84, max: 100 },
    { name: "Science", obtained: 72, max: 100 },
    { name: "Social Studies", obtained: 80, max: 100 },
  ]);

  const totals = useMemo(() => SmartMarksCalculator.calculatePercentage(subjects), [subjects]);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        {subjects.map((row, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2">
            <input
              type="text"
              value={row.name}
              onChange={(e) => {
                const next = [...subjects];
                next[idx].name = e.target.value;
                setSubjects(next);
              }}
              placeholder="Subject"
              className="col-span-5 min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
            />
            <input
              type="number"
              value={row.obtained}
              onChange={(e) => {
                const next = [...subjects];
                next[idx].obtained = Number(e.target.value);
                setSubjects(next);
              }}
              placeholder="Obtained"
              aria-label="Obtained Marks"
              className="col-span-3 min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
            />
            <input
              type="number"
              value={row.max}
              onChange={(e) => {
                const next = [...subjects];
                next[idx].max = Number(e.target.value);
                setSubjects(next);
              }}
              placeholder="Max"
              aria-label="Maximum Marks"
              className="col-span-3 min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm"
            />
            <button
              type="button"
              onClick={() => setSubjects((prev) => prev.filter((_, i) => i !== idx))}
              aria-label="Remove subject"
              className="col-span-1 flex items-center justify-center rounded-xl text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() =>
          setSubjects((prev) => [
            ...prev,
            { name: `Subject ${prev.length + 1}`, obtained: 0, max: 100 },
          ])
        }
        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-800 hover:bg-slate-50"
      >
        <Plus className="h-4 w-4" /> Add Subject
      </button>

      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <div className="text-sm font-semibold text-emerald-900">
          Total: {totals.obtained} / {totals.max}
        </div>
        <div className="mt-1 text-3xl font-extrabold text-brand-emerald">
          {totals.percentage.toFixed(2)}%
        </div>
        <div className="mt-1 text-sm font-bold text-slate-800">{totals.division}</div>
      </div>
    </div>
  );
}

function CgpaConverter() {
  const [cgpa, setCgpa] = useState<number>(8.2);
  const [board, setBoard] = useState<"cbse" | "aicte" | "vtu" | "direct10" | "scale4">("cbse");

  const percentage = useMemo(
    () => SmartMarksCalculator.convertCgpaToPercentage(cgpa, board),
    [cgpa, board]
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-bold text-slate-800">Enter CGPA</label>
          <input
            type="number"
            step="0.01"
            min={0}
            max={10}
            value={cgpa}
            onChange={(e) => setCgpa(Number(e.target.value))}
            className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 px-3 text-base"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-800">University / Board Formula</label>
          <select
            value={board}
            onChange={(e) =>
              setBoard(e.target.value as "cbse" | "aicte" | "vtu" | "direct10" | "scale4")
            }
            className="mt-1 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
          >
            <option value="cbse">CBSE (CGPA × 9.5)</option>
            <option value="aicte">AICTE / MAKAUT ((CGPA - 0.5) × 10)</option>
            <option value="vtu">VTU ((CGPA - 0.75) × 10)</option>
            <option value="direct10">10-Point Direct (CGPA × 10)</option>
            <option value="scale4">4-Point GPA Scale ((GPA / 4) × 100)</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-brand-blue/30 bg-brand-blue-light p-6">
        <div className="text-sm font-semibold text-brand-blue">Equivalent Percentage</div>
        <div className="mt-1 text-3xl font-extrabold text-slate-900">{percentage.toFixed(2)}%</div>
        <p className="mt-2 text-xs text-slate-600">
          Note: Always confirm your university&apos;s official conversion formula printed on your
          marksheet.
        </p>
      </div>
    </div>
  );
}

function SalaryEstimator() {
  const [level, setLevel] = useState<number>(7);
  const [basicPay, setBasicPay] = useState<number>(PAY_LEVEL_BASICS[7].minBasic);
  const [daPercent, setDaPercent] = useState<number>(53);
  const [cityClass, setCityClass] = useState<"X" | "Y" | "Z">("Y");
  const [transportAllowance, setTransportAllowance] = useState<number>(3600);
  const [includeNps, setIncludeNps] = useState<boolean>(true);

  const est = useMemo(
    () =>
      SmartPayMatrixEstimator.estimate({
        basicPay,
        daPercent,
        cityClass,
        transportAllowance,
        includeNps,
      }),
    [basicPay, daPercent, cityClass, transportAllowance, includeNps]
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-bold text-slate-800">7th CPC Pay Level</label>
          <select
            value={level}
            onChange={(e) => {
              const lvl = Number(e.target.value);
              setLevel(lvl);
              if (PAY_LEVEL_BASICS[lvl]) setBasicPay(PAY_LEVEL_BASICS[lvl].minBasic);
            }}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
          >
            {Object.entries(PAY_LEVEL_BASICS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label} — ₹{v.minBasic.toLocaleString("en-IN")}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800">Basic Pay (₹)</label>
          <input
            type="number"
            value={basicPay}
            onChange={(e) => setBasicPay(Number(e.target.value))}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800">DA Rate (%)</label>
          <input
            type="number"
            value={daPercent}
            onChange={(e) => setDaPercent(Number(e.target.value))}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800">City Classification (HRA)</label>
          <select
            value={cityClass}
            onChange={(e) => setCityClass(e.target.value as "X" | "Y" | "Z")}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
          >
            <option value="X">Class X Metro (30% HRA)</option>
            <option value="Y">Class Y Cities (20% HRA)</option>
            <option value="Z">Class Z Towns / Rural (10% HRA)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800">Transport Allowance (₹)</label>
          <input
            type="number"
            value={transportAllowance}
            onChange={(e) => setTransportAllowance(Number(e.target.value))}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>

        <label className="flex items-center gap-2 self-end pb-2 text-sm font-semibold text-slate-800">
          <input
            type="checkbox"
            checked={includeNps}
            onChange={(e) => setIncludeNps(e.target.checked)}
            className="h-4 w-4"
          />
          Deduct 10% Employee NPS
        </label>
      </div>

      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
          <div>
            <div className="text-slate-600">Basic Pay</div>
            <div className="font-bold">₹{est.basicPay.toLocaleString("en-IN")}</div>
          </div>
          <div>
            <div className="text-slate-600">DA ({daPercent}%)</div>
            <div className="font-bold">₹{est.daAmount.toLocaleString("en-IN")}</div>
          </div>
          <div>
            <div className="text-slate-600">HRA ({est.hraPercent}%)</div>
            <div className="font-bold">₹{est.hraAmount.toLocaleString("en-IN")}</div>
          </div>
          <div>
            <div className="text-slate-600">Gross Salary</div>
            <div className="font-extrabold text-brand-blue">
              ₹{est.grossSalary.toLocaleString("en-IN")}
            </div>
          </div>
          <div>
            <div className="text-slate-600">NPS Deduction</div>
            <div className="font-bold text-rose-700">
              -₹{est.npsDeduction.toLocaleString("en-IN")}
            </div>
          </div>
          <div>
            <div className="text-slate-600">Approx. In-Hand</div>
            <div className="text-xl font-extrabold text-brand-emerald">
              ₹{est.estimatedInHand.toLocaleString("en-IN")}
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-600">
          Indicative estimate only. Actual salary depends on official department allowances, CGHS,
          and applicable income tax.
        </p>
      </div>
    </div>
  );
}

function LoanEmiCalculator() {
  const [principal, setPrincipal] = useState(400000);
  const [rate, setRate] = useState(9.0);
  const [months, setMonths] = useState(60);

  const emi = useMemo(
    () => SmartLoanEmiCalculator.calculate(principal, rate, months),
    [principal, rate, months]
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-bold text-slate-800">Loan Amount (₹)</label>
          <input
            type="number"
            min={1000}
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-800">Interest Rate (% p.a.)</label>
          <input
            type="number"
            step="0.1"
            min={0}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-800">Tenure (Months)</label>
          <input
            type="number"
            min={1}
            max={360}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="mt-1 min-h-[46px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-brand-blue/30 bg-brand-blue-light p-6 sm:grid-cols-3">
        <div>
          <div className="text-xs font-bold uppercase text-brand-blue">Monthly EMI</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900">
            ₹{emi.monthlyEmi.toLocaleString("en-IN")}
          </div>
        </div>
        <div>
          <div className="text-xs font-bold uppercase text-slate-600">Total Interest</div>
          <div className="mt-1 text-xl font-extrabold text-amber-800">
            ₹{emi.totalInterest.toLocaleString("en-IN")}
          </div>
        </div>
        <div>
          <div className="text-xs font-bold uppercase text-slate-600">Total Repayment</div>
          <div className="mt-1 text-xl font-extrabold text-brand-emerald">
            ₹{emi.totalPayment.toLocaleString("en-IN")}
          </div>
        </div>
      </div>
    </div>
  );
}

function ExamScoreCalculator() {
  const [totalQuestions, setTotalQuestions] = useState(100);
  const [correct, setCorrect] = useState(72);
  const [wrong, setWrong] = useState(18);
  const [marksPerCorrect, setMarksPerCorrect] = useState(2);
  const [negativePenaltyFraction, setNegativePenaltyFraction] = useState(0.25);

  const res = useMemo(
    () =>
      SmartExamScoreCalculator.evaluate({
        totalQuestions,
        correct,
        wrong,
        marksPerCorrect,
        negativePenaltyFraction,
      }),
    [totalQuestions, correct, wrong, marksPerCorrect, negativePenaltyFraction]
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-bold text-slate-700">Total Questions</label>
          <input
            type="number"
            min={1}
            value={totalQuestions}
            onChange={(e) => setTotalQuestions(Number(e.target.value))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Correct Answers</label>
          <input
            type="number"
            min={0}
            value={correct}
            onChange={(e) => setCorrect(Number(e.target.value))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Wrong Answers</label>
          <input
            type="number"
            min={0}
            value={wrong}
            onChange={(e) => setWrong(Number(e.target.value))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700">Marks per Correct</label>
          <input
            type="number"
            step="0.5"
            min={0.5}
            value={marksPerCorrect}
            onChange={(e) => setMarksPerCorrect(Number(e.target.value))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-slate-700">Negative Marking Ratio</label>
          <select
            value={negativePenaltyFraction}
            onChange={(e) => setNegativePenaltyFraction(Number(e.target.value))}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
          >
            <option value={0}>No Negative Marking (0)</option>
            <option value={0.25}>1/4th (0.25 — SSC CGL/CHSL/Bank)</option>
            <option value={0.3333}>1/3rd (0.33 — UPSC / RRB)</option>
            <option value={0.5}>1/2 (0.50)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:grid-cols-4">
        <div>
          <div className="text-xs font-semibold text-slate-600">Net Score</div>
          <div className="text-2xl font-extrabold text-brand-emerald">
            {res.netScore} / {res.maxScore}
          </div>
        </div>
        <div>
          <div className="text-xs font-semibold text-slate-600">Score %</div>
          <div className="text-xl font-extrabold text-brand-blue">{res.percentage}%</div>
        </div>
        <div>
          <div className="text-xs font-semibold text-slate-600">Accuracy</div>
          <div className="text-xl font-extrabold text-slate-900">{res.accuracyPercent}%</div>
        </div>
        <div>
          <div className="text-xs font-semibold text-slate-600">Deducted Marks</div>
          <div className="text-xl font-extrabold text-rose-700">-{res.negativeMarks}</div>
        </div>
      </div>
    </div>
  );
}

function NumberToWordsTool() {
  const [amount, setAmount] = useState<number>(45850);
  const formatted = useMemo(() => SmartIndianNumberFormatter.formatIndianCurrency(amount), [amount]);
  const wordsEn = useMemo(() => SmartIndianNumberFormatter.toIndianWordsEn(amount), [amount]);

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-sm font-bold text-slate-800">Enter Amount in INR (₹)</label>
        <input
          type="number"
          min={0}
          value={amount}
          onChange={(e) => setAmount(Math.max(0, Number(e.target.value)))}
          className="mt-1 min-h-[48px] w-full rounded-xl border border-brand-blue px-3 text-lg font-bold"
        />
      </div>

      <div className="rounded-2xl border border-brand-blue/30 bg-brand-blue-light p-6 space-y-2">
        <div className="text-xs font-bold uppercase text-brand-blue">Indian Number Format</div>
        <div className="text-3xl font-extrabold text-slate-900">{formatted}</div>
        <div className="pt-2 text-xs font-bold uppercase text-slate-600">In Words (For Challan / DD / Forms)</div>
        <div className="text-lg font-bold text-brand-emerald">{wordsEn}</div>
      </div>
    </div>
  );
}
