import { NextResponse } from "next/server";
import { getIngestionRecords, getIngestionStats } from "@/core/ingestion-store";

export async function GET() {
  const records = getIngestionRecords();
  const stats = getIngestionStats();

  return NextResponse.json({ 
    ok: true, 
    records,
    stats
  });
}
