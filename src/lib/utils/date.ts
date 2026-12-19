const IST_TIMEZONE = "Asia/Kolkata";

/** Returns current YYYY-MM-DD in Asia/Kolkata */
export function getTodayIstDateString(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

/** Returns ISO-like IST timestamp string for display and logs */
export function getNowIstIso(now: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat("sv-SE", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(now);
  return `${formatted.replace(" ", "T")}+05:30`;
}

/**
 * Checks if a deadline (YYYY-MM-DD) has expired relative to Asia/Kolkata midnight.
 * A listing with deadline 2026-12-19 remains active throughout 2026-12-19 IST.
 */
export function isDeadlineExpiredIst(deadline?: string, now: Date = new Date()): boolean {
  if (!deadline) return false;
  const clean = deadline.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return false;
  const todayIst = getTodayIstDateString(now);
  return clean < todayIst;
}

/** Days remaining until deadline in Asia/Kolkata (0 = today, negative = expired) */
export function daysUntilDeadlineIst(deadline?: string, now: Date = new Date()): number | null {
  if (!deadline) return null;
  const clean = deadline.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return null;
  const todayIst = getTodayIstDateString(now);
  const d1 = Date.parse(`${todayIst}T00:00:00Z`);
  const d2 = Date.parse(`${clean}T00:00:00Z`);
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
}

export function formatReadableDate(dateStr?: string, lang: "hi" | "en" = "en"): string {
  if (!dateStr) return lang === "hi" ? "अधिसूचना देखें" : "Check Notification";
  const clean = dateStr.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return dateStr;
  const parsed = new Date(`${clean}T00:00:00+05:30`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === "hi" ? "hi-IN" : "en-IN", {
    timeZone: IST_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

/** Exact age breakdown (years, months, days) between DOB and target date */
export function calculateExactAge(
  dobStr: string,
  asOnDateStr?: string
): { years: number; months: number; days: number } | null {
  const targetStr = asOnDateStr || getTodayIstDateString();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dobStr) || !/^\d{4}-\d{2}-\d{2}$/.test(targetStr)) {
    return null;
  }
  const [y1, m1, d1] = dobStr.split("-").map(Number);
  const [y2, m2, d2] = targetStr.split("-").map(Number);

  const dob = new Date(Date.UTC(y1, m1 - 1, d1));
  const target = new Date(Date.UTC(y2, m2 - 1, d2));
  if (target < dob) return null;

  let years = y2 - y1;
  let months = m2 - m1;
  let days = d2 - d1;

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(Date.UTC(y2, m2 - 1, 0)).getUTCDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}
