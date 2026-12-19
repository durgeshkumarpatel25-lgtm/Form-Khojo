import { NextResponse } from "next/server";
import { hashPassword, SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";
import { repository } from "@/lib/db/repository";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getNowIstIso } from "@/lib/utils/date";
import { authRegisterSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`api:register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many registration attempts." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = authRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid registration input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await repository.findUserByEmail(parsed.data.email);
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const userId = `usr-${crypto.randomUUID()}`;
  const profile = await repository.createUser({
    id: userId,
    email: parsed.data.email,
    name: parsed.data.name,
    passwordHash,
    role: "citizen",
    state: parsed.data.state,
    preferredLanguage: parsed.data.preferredLanguage,
    savedIds: [],
    tracked: [],
    createdAt: getNowIstIso(),
  });

  const token = await signSessionToken({
    userId: profile.id,
    email: profile.email,
    name: profile.name,
    role: profile.role,
    exp: Date.now() + 7 * 86_400_000,
  });

  const res = NextResponse.json({ user: profile }, { status: 201 });
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 86_400,
  });
  return res;
}
