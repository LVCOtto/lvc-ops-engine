import { NextResponse } from "next/server";
import { getManualMissingPartNumbersCases } from "@/modules/missing-part-numbers/test-case-store";

export async function GET() {
  try {
    // Return manually submitted cases (includes context support)
    const cases = getManualMissingPartNumbersCases();

    return NextResponse.json({
      ok: true,
      moduleId: "missing-part-numbers",
      count: cases.length,
      cases: cases.map((c) => ({
        caseId: c.caseId,
        jobNumber: c.jobNumber,
        makeModel: c.makeModel,
        context: c.context,
        status: c.status,
        receivedAt: c.receivedAt,
      })),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Failed to load cases",
      },
      { status: 500 }
    );
  }
}
