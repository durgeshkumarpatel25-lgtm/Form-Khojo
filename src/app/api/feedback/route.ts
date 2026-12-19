import { NextResponse } from "next/server";
import { repository } from "@/lib/db/repository";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getNowIstIso } from "@/lib/utils/date";
import { feedbackSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`api:feedback:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many submissions. Please wait." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid form fields", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const entry = {
    id: `fb-${Date.now()}`,
    ...parsed.data,
    status: "open" as const,
    createdAt: getNowIstIso(),
  };

  await repository.addFeedback(entry);
  return NextResponse.json({ ok: true, id: entry.id }, { status: 201 });
}
