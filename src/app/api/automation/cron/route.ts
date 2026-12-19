import { NextResponse } from "next/server";
import { checkAndExpireDeadlinesIst, runAutomationBatch } from "@/lib/automation/pipeline";

export const dynamic = "force-dynamic";

function isAuthorizedCron(request: Request): boolean {
  const cronSecret = process.env.CRON_SECRET || process.env.AUTOMATION_CRON_SECRET;
  const authHeader = request.headers.get("authorization") || "";
  if (cronSecret && authHeader === `Bearer ${cronSecret}`) return true;
  if (request.headers.get("x-vercel-cron") === "1" && !cronSecret) return true;
  return false;
}

async function handleCron(request: Request) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ error: "Unauthorized cron trigger" }, { status: 401 });
  }

  const url = new URL(request.url);
  const task = url.searchParams.get("task") || "all";

  if (task === "deadlines") {
    const deadlineReport = await checkAndExpireDeadlinesIst();
    return NextResponse.json({ ok: true, task, deadlineReport });
  }

  const logs = await runAutomationBatch();
  const deadlineReport = await checkAndExpireDeadlinesIst();
  return NextResponse.json({ ok: true, task, logs, deadlineReport });
}

export async function GET(request: Request) {
  return handleCron(request);
}

export async function POST(request: Request) {
  return handleCron(request);
}
