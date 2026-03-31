import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "lvc-ops-engine",
    timestamp: new Date().toISOString(),
  });
}
