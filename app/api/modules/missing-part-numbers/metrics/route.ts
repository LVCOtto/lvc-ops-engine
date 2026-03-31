import { NextResponse } from "next/server";
import { getMissingPartNumbersMetrics } from "@/modules/missing-part-numbers/run-store";

export async function GET() {
  const metrics = getMissingPartNumbersMetrics();
  return NextResponse.json({ ok: true, metrics });
}
