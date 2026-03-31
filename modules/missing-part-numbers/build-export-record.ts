import { MissingPartNumbersCanonicalCase } from "@/core/canonical-case";
import { MissingPartNumbersResult } from "@/core/module-output";
import { MissingPartNumbersExportRecord } from "@/core/export-record";

export function buildMissingPartNumbersExportRecord(
  input: MissingPartNumbersCanonicalCase,
  result: MissingPartNumbersResult,
  exportTarget: "review-queue" | "email-draft" | "table-export"
): MissingPartNumbersExportRecord {
  return {
    exportId: `EXP-${Date.now()}`,
    caseId: input.caseId,
    moduleId: "missing-part-numbers",
    jobNumber: input.jobNumber,
    machineText: input.machineText,
    summary: result.summary,
    confidence: result.confidence,
    requiresReview: result.requiresReview,
    suggestedParts: result.suggestedParts,
    recommendations: result.recommendations,
    exportStatus: "Pending",
    exportTarget,
    createdAt: new Date().toISOString(),
  };
}