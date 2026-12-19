import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const rawClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() || "";
  const pubId = rawClient.replace(/^ca-/i, "");

  if (!pubId.startsWith("pub-")) {
    return new NextResponse(
      "# FormKhojo ads.txt — Set NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX to activate.\n",
      {
        status: 200,
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      }
    );
  }

  return new NextResponse(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
