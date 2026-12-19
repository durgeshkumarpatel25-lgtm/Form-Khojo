/**
 * Hinglish, Hindi & Regional Transliteration Synonym Expansion Map
 * Helps rural and mobile users search naturally in Hindi, Hinglish, or English.
 */
const SYNONYM_GROUPS: string[][] = [
  ["सरकारी", "sarkari", "government", "govt", "central", "state"],
  ["नौकरी", "naukri", "job", "jobs", "bharti", "recruitment", "vacancy", "rojgar"],
  ["प्राइवेट", "private", "company", "corporate", "mnc", "it"],
  ["योजना", "yojana", "scheme", "schemes", "yojna", "benefit"],
  ["महिला", "mahila", "women", "female", "ladli", "beti", "mahilaon"],
  ["छात्रवृत्ति", "chhatravritti", "scholarship", "scholarships", "nsp", "stipend", "fellowship"],
  ["किसान", "kisan", "farmer", "krishi", "pm kisan", "samman nidhi"],
  ["प्रवेश", "pravesh", "admission", "admissions", "counseling", "cuet", "college"],
  ["एडमिट कार्ड", "admit card", "pravesh patra", "hall ticket", "call letter"],
  ["रिजल्ट", "result", "results", "parinam", "merit list", "cutoff"],
  ["उत्तर कुंजी", "answer key", "uttar kunji", "model answer"],
  ["12वीं", "12vi", "12th", "12th pass", "higher secondary", "inter", "intermediate", "hsc"],
  ["10वीं", "10vi", "10th", "10th pass", "matric", "high school", "ssc"],
  ["स्नातक", "graduate", "graduation", "degree", "ba", "bsc", "bcom"],
  ["निःशुल्क", "free", "muft", "no fee", "zero fee"],
  ["रेलवे", "railway", "rrb", "rrc"],
  ["छत्तीसगढ़", "chhattisgarh", "cg", "cg vyapam", "raipur", "bilaspur"],
  ["नोएडा", "noida", "uttar pradesh", "up"],
];

export function normalizeQueryText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function expandSearchTerms(rawQuery: string): string[] {
  const normalized = normalizeQueryText(rawQuery);
  if (!normalized) return [];

  const tokens = normalized.split(" ").filter(Boolean);
  const expanded = new Set<string>([normalized, ...tokens]);

  for (const group of SYNONYM_GROUPS) {
    const matched = group.some(
      (term) => normalized.includes(term) || tokens.includes(term)
    );
    if (matched) {
      for (const synonym of group) {
        expanded.add(synonym);
      }
    }
  }

  return Array.from(expanded);
}

/** Bounded Levenshtein distance for typing mistake tolerance */
export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  if (Math.abs(a.length - b.length) > 3) return 99;

  const matrix: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

export function fuzzyTokenMatches(token: string, corpusWords: string[]): boolean {
  if (token.length < 3) return corpusWords.some((w) => w.includes(token));
  const maxDist = token.length >= 6 ? 2 : 1;
  return corpusWords.some((w) => {
    if (w.includes(token)) return true;
    if (Math.abs(w.length - token.length) > maxDist) return false;
    return levenshteinDistance(token, w) <= maxDist;
  });
}
