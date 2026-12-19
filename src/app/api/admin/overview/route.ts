import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { repository } from "@/lib/db/repository";
import { isDeadlineExpiredIst } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getCurrentSession();
  if (!session || (session.role !== "admin" && session.role !== "reviewer")) {
    return NextResponse.json({ error: "Admin or reviewer role required" }, { status: 403 });
  }

  const [opportunities, sources, logs, aiUsage, feedback, auditLogs] = await Promise.all([
    repository.listOpportunities({ includeUnverified: true }),
    repository.listSources(),
    repository.listAutomationLogs(30),
    repository.getAiTokenUsage(),
    repository.listFeedback(),
    repository.listAuditLogs(30),
  ]);

  const activeApplications = opportunities.filter(
    (o) =>
      o.verificationStatus === "verified" &&
      !isDeadlineExpiredIst(o.applicationDeadline) &&
      o.currentStage !== "Application Closed" &&
      o.currentStage !== "Archived"
  ).length;

  const expiredApplications = opportunities.filter(
    (o) =>
      o.currentStage === "Application Closed" || isDeadlineExpiredIst(o.applicationDeadline)
  ).length;

  const pendingVerification = opportunities.filter(
    (o) => o.verificationStatus === "pending_review"
  ).length;

  const totalViews = opportunities.reduce((acc, o) => acc + (o.viewsCount || 0), 0);

  return NextResponse.json({
    metrics: {
      totalListings: opportunities.length,
      activeApplications,
      expiredApplications,
      pendingVerification,
      failedAutomationJobs: logs.filter((l) => l.status === "failed").length,
      duplicateReports: logs.reduce((acc, l) => acc + l.duplicateCount, 0),
      aiUsage,
      storageEstimateMb: Number((opportunities.length * 0.04).toFixed(2)),
      totalViews,
      revenueInrEstimated: 0, // Transparently 0 until AdSense/sponsored configured
    },
    opportunities,
    sources,
    logs,
    feedback,
    auditLogs,
  });
}
