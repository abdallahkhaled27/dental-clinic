import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// For an uptime monitor (see "Operations" in the README). Answers 200 only
// when the app can actually reach its database — a homepage check alone
// stays green while every booking, login and chat request is failing
// because the database is paused or unreachable. Says nothing else about
// the system, so it's safe to leave public.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Health check: database unreachable:", error);
    return NextResponse.json(
      { status: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
