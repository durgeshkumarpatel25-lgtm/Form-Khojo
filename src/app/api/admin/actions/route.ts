import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { runAutomationBatch } from "@/lib/automation/pipeline";
import { repository } from "@/lib/db/repository";
import { getNowIstIso } from "@/lib/utils/date";
import { adminActionSchema } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || (session.role !== "admin" && session.role !== "reviewer")) {
    return NextResponse.json({ error: "Admin or reviewer access required" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = adminActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid admin action", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { action, targetId, updates, reason } = parsed.data;
  const nowIst = getNowIstIso();

  let result: unknown = null;

  if (action === "approve" || action === "publish") {
    result = await repository.updateOpportunityById(targetId, {
      verificationStatus: "verified",
      lastVerifiedAt: nowIst,
    });
  } else if (action === "reject") {
    result = await repository.updateOpportunityById(targetId, {
      verificationStatus: "rejected",
    });
  } else if (action === "archive") {
    result = await repository.updateOpportunityById(targetId, {
      verificationStatus: "archived",
      currentStage: "Archived",
    });
  } else if (action === "restore") {
    result = await repository.updateOpportunityById(targetId, {
      verificationStatus: "verified",
      currentStage: "Application Open",
    });
  } else if (action === "edit" && updates) {
    result = await repository.updateOpportunityById(targetId, {
      ...updates,
      lastVerifiedAt: nowIst,
    });
  } else if (action === "disable_source") {
    result = await repository.updateSource(targetId, {
      enabled: false,
      lastStatus: "disabled",
    });
  } else if (action === "enable_source") {
    result = await repository.updateSource(targetId, {
      enabled: true,
      permissionVerified: true,
      consecutiveFailures: 0,
    });
  } else if (action === "run_automation" || action === "reprocess") {
    result = await runAutomationBatch(targetId === "all" ? undefined : [targetId]);
  }

  await repository.addAuditLog({
    id: `audit-${Date.now()}`,
    actorId: session.userId,
    actorRole: session.role,
    action: `ADMIN_${action.toUpperCase()}`,
    targetType: action.includes("source") || action === "run_automation" ? "source" : "opportunity",
    targetId,
    details: reason || `Executed ${action} on ${targetId}`,
    createdAt: nowIst,
  });

  return NextResponse.json({ ok: true, action, targetId, result });
}
