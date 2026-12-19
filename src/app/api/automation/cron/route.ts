import { NextResponse } from "next/server";
import { checkAndExpireDeadlinesIst, runAutomationBatch } from "@/lib/automation/pipeline";

export async function POST(request: Request) {
  const secret = process.env.AUTOMATION_CRON_SECRET;
  const authHeader = request.headers.get("authorization") || "";
  if (!secret || authHeader !== `Bearer ${secret}`) {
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
