import { NextResponse } from "next/server";
import { runMissingPartNumbersAi } from "@/modules/missing-part-numbers/run-ai";
import { getManualMissingPartNumbersCases } from "@/modules/missing-part-numbers/test-case-store";
import { createModuleRunState } from "@/core/module-runner";
import {
  addMissingPartNumbersRun,
  completeMissingPartNumbersRun,
  failMissingPartNumbersRun,
} from "@/modules/missing-part-numbers/run-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { caseId?: string };
    
    // Get the most recent case if no specific caseId provided
    const cases = getManualMissingPartNumbersCases();
    const targetCase = body.caseId 
      ? cases.find(c => c.caseId === body.caseId)
      : cases[0];

    if (!targetCase) {
      return NextResponse.json(
        { ok: false, message: "No case found to process" },
        { status: 404 }
      );
    }

    // Create a run record
    const run = createModuleRunState("missing-part-numbers", targetCase.caseId);
    addMissingPartNumbersRun(run);

    try {
      // Run AI processing
      const result = await runMissingPartNumbersAi(targetCase);
      completeMissingPartNumbersRun(run.runId, result);
      
      return NextResponse.json({ 
        ok: true, 
        run, 
        result,
        message: "Case processed successfully"
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Processing failed";
      failMissingPartNumbersRun(run.runId, message);
      
      return NextResponse.json(
        { ok: false, run, message, error: message }, 
        { status: 500 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: "Invalid request" },
      { status: 400 }
    );
  }
}
