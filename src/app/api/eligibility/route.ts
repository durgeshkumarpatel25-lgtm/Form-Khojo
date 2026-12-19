import { NextResponse } from "next/server";
import { parseNaturalLanguageEligibility } from "@/lib/ai/gemini";
import { detectSensitiveCitizenInput } from "@/lib/eligibility/pii-guard";
import { evaluateEligibilityRules, RULE_ENGINE_VERSION } from "@/lib/eligibility/rules";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { eligibilityInputSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`api:eligibility:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit reached. Try again in a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = eligibilityInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const piiCheck = detectSensitiveCitizenInput(
    [parsed.data.naturalLanguageQuery, parsed.data.district, parsed.data.occupation]
      .filter(Boolean)
      .join(" ")
  );
  if (piiCheck.blocked) {
    return NextResponse.json({ error: piiCheck.reason }, { status: 400 });
  }

  let effectiveInput = { ...parsed.data };
  let usedAi = false;

  if (parsed.data.naturalLanguageQuery?.trim()) {
    const nl = await parseNaturalLanguageEligibility(parsed.data.naturalLanguageQuery);
    usedAi = nl.usedAi;
    effectiveInput = {
      ...nl.parsed,
      ...Object.fromEntries(
        Object.entries(effectiveInput).filter(([, v]) => v !== undefined && v !== "")
      ),
    };
  }

  const evaluations = evaluateEligibilityRules(effectiveInput);

  return NextResponse.json({
    ruleEngineVersion: RULE_ENGINE_VERSION,
    interpretedInput: effectiveInput,
    usedAiInterpreter: usedAi,
    disclaimer:
      "Evaluated using verified versioned rules. Always verify final eligibility on the official website.",
    evaluations,
  });
}
