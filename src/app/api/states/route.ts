import { NextResponse } from "next/server";
import { getStatePortalInfo, INDIA_STATE_DIRECTORY } from "@/data/india-states-districts";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const stateParam = url.searchParams.get("state");

  if (stateParam) {
    const info = getStatePortalInfo(stateParam);
    if (!info) {
      return NextResponse.json({ error: "State or UT not found" }, { status: 404 });
    }
    return NextResponse.json(info, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400" },
    });
  }

  return NextResponse.json(
    {
      totalStatesAndUTs: INDIA_STATE_DIRECTORY.length,
      states: INDIA_STATE_DIRECTORY,
    },
    {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400" },
    }
  );
}
