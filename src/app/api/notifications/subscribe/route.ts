import { NextResponse } from "next/server";
import { z } from "zod";
import { repository } from "@/lib/db/repository";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const subscriptionSchema = z.object({
  endpoint: z.string().url(),
  keys: z.record(z.string()).default({}),
  topics: z.array(z.string()).max(20).default(["all"]),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`api:push:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limited" }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = subscriptionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid subscription payload" }, { status: 400 });
  }

  await repository.addPushSubscription({
    id: `push-${Date.now()}`,
    endpoint: parsed.data.endpoint,
    keys: parsed.data.keys,
    topics: parsed.data.topics,
  });

  return NextResponse.json({ ok: true, vapidConfigured: Boolean(process.env.VAPID_PRIVATE_KEY) });
}
