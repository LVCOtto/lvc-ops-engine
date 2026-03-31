import { NextResponse } from "next/server";
import { getMissingPartNumbersRuns } from "@/modules/missing-part-numbers/run-store";

export async function GET() {
  const runs = getMissingPartNumbersRuns();
  return NextResponse.json({ ok: true, runs });
}
