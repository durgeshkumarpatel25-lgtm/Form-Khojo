import { NextResponse } from "next/server";
import {
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth/session";
import { repository } from "@/lib/db/repository";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";
import { getNowIstIso } from "@/lib/utils/date";
import { authLoginSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`api:login:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many login attempts. Wait 1 minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = authLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid email and password required" }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase().trim();
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@formkhojo.in").toLowerCase();
  const adminBootstrap = process.env.ADMIN_BOOTSTRAP_PASSWORD;

  let user = await repository.findUserByEmail(email);

  // Bootstrap admin only when explicitly configured via env var
  if (!user && email === adminEmail && adminBootstrap && parsed.data.password === adminBootstrap) {
    const passwordHash = await hashPassword(adminBootstrap);
    await repository.createUser({
      id: "usr-admin-root",
      email: adminEmail,
      name: "FormKhojo Admin",
      passwordHash,
      role: "admin",
      preferredLanguage: "en",
      savedIds: [],
      tracked: [],
      createdAt: getNowIstIso(),
    });
    user = await repository.findUserByEmail(email);
  }

  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const token = await signSessionToken({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    exp: Date.now() + 7 * 86_400_000,
  });

  const { passwordHash: _omit, ...safeProfile } = user;
  const res = NextResponse.json({ user: safeProfile });
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 86_400,
  });
  return res;
}
