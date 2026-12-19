import { NextResponse } from "next/server";
import { getCurrentSession, SESSION_COOKIE_NAME } from "@/lib/auth/session";
import { repository } from "@/lib/db/repository";
import type { TrackedOpportunity } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ user: null });
  }
  const user = await repository.findUserByEmail(session.email);
  if (!user) {
    return NextResponse.json({ user: null });
  }
  const { passwordHash: _omit, ...profile } = user;
  return NextResponse.json({ user: profile });
}

export async function PATCH(request: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as {
    savedIds?: string[];
    tracked?: TrackedOpportunity[];
    state?: string;
    preferredLanguage?: string;
  };

  const updated = await repository.updateUserById(session.userId, {
    ...(Array.isArray(body.savedIds) ? { savedIds: body.savedIds.slice(0, 100) } : {}),
    ...(Array.isArray(body.tracked) ? { tracked: body.tracked.slice(0, 100) } : {}),
    ...(typeof body.state === "string" ? { state: body.state } : {}),
    ...(typeof body.preferredLanguage === "string"
      ? { preferredLanguage: body.preferredLanguage }
      : {}),
  });

  if (!updated) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ user: updated });
}

export async function DELETE() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  }
  await repository.deleteUserById(session.userId);
  await repository.addAuditLog({
    id: `audit-${Date.now()}`,
    actorId: session.userId,
    actorRole: session.role,
    action: "USER_SELF_DELETE",
    targetType: "user",
    targetId: session.userId,
    details: "User deleted their account and saved data.",
    createdAt: new Date().toISOString(),
  });
  const res = NextResponse.json({ deleted: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  return res;
}
