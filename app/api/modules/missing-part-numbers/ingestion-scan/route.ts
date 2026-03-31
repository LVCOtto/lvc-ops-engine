import { NextResponse } from "next/server";
import { scanAllFileSources } from "@/core/ingestion-processor";
import { getIngestionRecords } from "@/core/ingestion-store";

export async function POST() {
  try {
    const result = await scanAllFileSources();
    const allRecords = getIngestionRecords();
    
    return NextResponse.json({ 
      ok: true, 
      message: "File scan completed",
      result,
      stats: {
        totalRecords: allRecords.length,
        pending: allRecords.filter(r => r.status === "pending").length,
        processed: allRecords.filter(r => r.status === "processed").length,
        failed: allRecords.filter(r => r.status === "failed").length,
      }
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Scan failed";
    console.error("Scan error:", err);
    return NextResponse.json(
      { 
        ok: false, 
        message: errorMsg,
        error: errorMsg
      },
      { status: 500 }
    );
  }
}
