import { NextResponse } from "next/server";
import { missingPartNumberSampleCases } from "@/modules/missing-part-numbers/sample-cases";
import { getManualMissingPartNumbersCases } from "@/modules/missing-part-numbers/test-case-store";

export async function GET() {
  const manualCases = getManualMissingPartNumbersCases();
  const sampleCases = missingPartNumberSampleCases;

  const manualQueue = manualCases.map((c) => ({
    id: c.caseId,
    quoteRef: c.quoteRef,
    machine: c.machine,
    issue: "Manual intake case",
    notes: c.engineerNotes,
    status: c.status,
    confidenceHint: "Pending",
  }));

  const sampleQueue = sampleCases.map((c) => ({
    id: c.id,
    quoteRef: c.quoteRef,
    machine: c.machine,
    issue: c.issue,
    notes: c.notes,
    status: c.status,
    confidenceHint: c.confidenceHint,
  }));

  const queue = [...manualQueue, ...sampleQueue];

  return NextResponse.json({
    ok: true,
    moduleId: "missing-part-numbers",
    sampleCount: sampleCases.length,
    manualCount: manualCases.length,
    queue,
  });
}
