import { repository } from "@/lib/db/repository";
import type { EligibilityInput } from "@/lib/types";

const DEFAULT_GEMINI_MODEL = "gemini-2.0-flash";

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  usageMetadata?: {
    totalTokenCount?: number;
  };
}

async function callGeminiJson(prompt: string, estimatedTokens = 800): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const budget = await repository.recordAiTokens(estimatedTokens);
  if (!budget.allowed) {
    return null;
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 600,
          responseMimeType: "application/json",
        },
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as GeminiResponse;
    const actualTokens = data.usageMetadata?.totalTokenCount;
    if (typeof actualTokens === "number" && actualTokens > estimatedTokens) {
      await repository.recordAiTokens(actualTokens - estimatedTokens);
    }
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Deterministic fallback + optional Gemini NL parser.
 * AI ONLY converts citizen natural language into structured questionnaire fields;
 * it NEVER invents eligibility rules.
 */
export async function parseNaturalLanguageEligibility(
  text: string
): Promise<{ parsed: Partial<EligibilityInput>; usedAi: boolean }> {
  const lower = text.toLowerCase();
  const fallback: Partial<EligibilityInput> = {};

  if (/\b(female|woman|women|mahila|girl|ladki)\b/.test(lower)) fallback.gender = "female";
  else if (/\b(male|man|boy|purush)\b/.test(lower)) fallback.gender = "male";

  if (/\b(chhattisgarh|cg|raipur|bilaspur)\b/.test(lower)) fallback.state = "Chhattisgarh";
  else if (/\b(uttar pradesh|up|noida|lucknow)\b/.test(lower)) fallback.state = "Uttar Pradesh";
  else if (/\b(delhi)\b/.test(lower)) fallback.state = "Delhi";

  if (/\b(mca)\b/.test(lower)) fallback.education = "MCA";
  else if (/\b(post graduate|pg|mtech|ma|msc)\b/.test(lower)) fallback.education = "Post Graduate";
  else if (/\b(graduate|graduation|ba|bsc|bcom|btech|degree)\b/.test(lower)) fallback.education = "Graduate";
  else if (/\b(12th|12vi|inter|higher secondary)\b/.test(lower)) fallback.education = "12th Pass";
  else if (/\b(10th|10vi|matric)\b/.test(lower)) fallback.education = "10th Pass";

  if (/\b(farmer|kisan|kheti)\b/.test(lower)) {
    fallback.isFarmer = true;
    fallback.occupation = "Farmer";
  }
  if (/\b(student|chhatra|padhai|college)\b/.test(lower)) {
    fallback.isStudent = true;
    fallback.occupation = "Student";
  }
  if (/\b(obc)\b/.test(lower)) fallback.category = "OBC";
  else if (/\b(sc)\b/.test(lower)) fallback.category = "SC";
  else if (/\b(st)\b/.test(lower)) fallback.category = "ST";
  else if (/\b(ews)\b/.test(lower)) fallback.category = "EWS";

  if (!isGeminiConfigured()) {
    return { parsed: fallback, usedAi: false };
  }

  const prompt = `Extract ONLY structured citizen profile fields from this Indian query as JSON with optional keys: state, education (one of: "10th Pass","12th Pass","Diploma","Graduate","MCA","Post Graduate"), occupation, category ("General","OBC","SC","ST","EWS"), gender ("female","male"), isFarmer (boolean), isStudent (boolean). Do not invent facts or rules. Query: ${JSON.stringify(
    text
  )}`;

  const aiRaw = await callGeminiJson(prompt, 500);
  if (!aiRaw) return { parsed: fallback, usedAi: false };

  try {
    const parsedJson = JSON.parse(aiRaw) as Partial<EligibilityInput>;
    return { parsed: { ...fallback, ...parsedJson }, usedAi: true };
  } catch {
    return { parsed: fallback, usedAi: false };
  }
}

export async function extractOpportunityFromTextWithAi(
  rawText: string,
  sourceUrl: string
): Promise<Record<string, unknown> | null> {
  if (!isGeminiConfigured()) return null;
  const prompt = `Extract structured Indian job/scheme fields ONLY from the provided verified text (source: ${sourceUrl}). Return JSON with keys: title, organization, advtNumber, applicationDeadline (YYYY-MM-DD or null), qualifications (array), shortSummary. Never fabricate missing dates. Text:\n${rawText.slice(
    0,
    4000
  )}`;
  const raw = await callGeminiJson(prompt, 1200);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
}
