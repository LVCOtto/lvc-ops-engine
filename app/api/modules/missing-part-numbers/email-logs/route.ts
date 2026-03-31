import { NextResponse, NextRequest } from "next/server";
import { getEmailAuditLogger } from "@/lib/email-audit-log";

/**
 * GET /api/modules/missing-part-numbers/email-logs
 * 
 * Retrieve email delivery logs and statistics
 * 
 * Query parameters:
 * - caseId?: string - Filter logs by case ID
 * - type?: "logs" | "stats" - Type of data to return (default: "logs")
 * - limit?: number - Number of logs to return (default: 50)
 * - startDate?: ISO string - Filter logs after this date
 * - endDate?: ISO string - Filter logs before this date
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const caseId = searchParams.get("caseId");
    const type = searchParams.get("type") || "logs";
    const limit = Math.min(parseInt(searchParams.get("limit") || "50"), 200);

    const logger = getEmailAuditLogger();

    if (type === "stats") {
      const startDateStr = searchParams.get("startDate");
      const endDateStr = searchParams.get("endDate");

      const startDate = startDateStr ? new Date(startDateStr) : undefined;
      const endDate = endDateStr ? new Date(endDateStr) : undefined;

      const stats = logger.getStats(startDate, endDate);

      return NextResponse.json(
        {
          ok: true,
          type: "stats",
          ...stats,
        },
        { status: 200 }
      );
    }

    // Default: return logs
    let logs;
    if (caseId) {
      logs = logger.getLogsForCase(caseId, limit);
    } else {
      logs = logger.getRecentLogs(limit);
    }

    return NextResponse.json(
      {
        ok: true,
        type: "logs",
        count: logs.length,
        logs,
      },
      { status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`[EMAIL-LOGS-API] Error:`, error);

    return NextResponse.json(
      {
        ok: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
