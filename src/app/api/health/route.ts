import { NextResponse } from "next/server";
import { getDataMode, repository } from "@/lib/db/repository";
import { getNowIstIso } from "@/lib/utils/date";

export const dynamic = "force-dynamic";

export async function GET() {
  const aiUsage = await repository.getAiTokenUsage();
  return NextResponse.json({
    ok: true,
    service: "FormKhojo",
    domain: "formkhojo.in",
    dataMode: getDataMode(),
    timezone: "Asia/Kolkata",
    timestampIst: getNowIstIso(),
    aiUsage,
  });
}
