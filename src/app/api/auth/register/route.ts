import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Citizen account creation is disabled. All FormKhojo features work directly without registration.",
    },
    { status: 403 }
  );
}
