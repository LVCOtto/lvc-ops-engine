import { NextResponse } from "next/server";
import { LiveLogEntry } from "@/core/live-log";
import { proteanMissingPartNumbersSampleInput } from "@/modules/missing-part-numbers/protean-sample-input";
import { normaliseProteanMissingPartNumbersInput } from "@/modules/missing-part-numbers/normalise-protean-input";
import { decideMissingPartNumbersCase } from "@/modules/missing-part-numbers/decision";
import { mockMissingPartNumbersResult } from "@/modules/missing-part-numbers/mock-result";

export async function GET() {
  const canonical = normaliseProteanMissingPartNumbersInput(proteanMissingPartNumbersSampleInput);
  const decision = decideMissingPartNumbersCase(canonical);

  const entries: LiveLogEntry[] = [
    {
      id: "log-1",
      caseId: canonical.caseId,
      jobNumber: canonical.jobNumber,
      machineText: canonical.machineText,
      stage: "Input",
      status: "Received",
      detail: "Received raw Protean intake from access-export",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "log-2",
      caseId: canonical.caseId,
      jobNumber: canonical.jobNumber,
      machineText: canonical.machineText,
      stage: "Input",
      status: "Normalised",
      detail: "Normalised to canonical case format",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "log-3",
      caseId: canonical.caseId,
      jobNumber: canonical.jobNumber,
      machineText: canonical.machineText,
      stage: "Input",
      status: decision.action === "accept" ? "Accepted" : decision.action === "skip" ? "Skipped" : "Awaiting Review",
      detail: decision.reason,
      updatedAt: new Date().toISOString(),
    },
    {
      id: "log-4",
      caseId: canonical.caseId,
      jobNumber: canonical.jobNumber,
      machineText: canonical.machineText,
      stage: "Engine",
      status: "Processing",
      detail: "Running AI analysis with OpenAI",
      confidence: "Pending",
      updatedAt: new Date().toISOString(),
    },
    {
      id: "log-5",
      caseId: canonical.caseId,
      jobNumber: canonical.jobNumber,
      machineText: canonical.machineText,
      stage: "Engine",
      status: mockMissingPartNumbersResult.requiresReview ? "Awaiting Review" : "Completed",
      detail: mockMissingPartNumbersResult.summary,
      confidence: mockMissingPartNumbersResult.confidence,
      reviewRequired: mockMissingPartNumbersResult.requiresReview,
      updatedAt: new Date().toISOString(),
    },
    {
      id: "log-6",
      caseId: canonical.caseId,
      jobNumber: canonical.jobNumber,
      machineText: canonical.machineText,
      stage: "Action / Output",
      status: "Exported",
      detail: "Transformed to export record and stored",
      updatedAt: new Date().toISOString(),
    },
  ];

  return NextResponse.json({
    ok: true,
    moduleId: "missing-part-numbers",
    count: entries.length,
    entries,
  });
}