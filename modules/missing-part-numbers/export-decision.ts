import { MissingPartNumbersCanonicalCase } from "@/core/canonical-case";
import { MissingPartNumbersResult } from "@/core/module-output";

export function decideMissingPartNumbersExportTarget(
  input: MissingPartNumbersCanonicalCase,
  result: MissingPartNumbersResult
): "review-queue" | "email-draft" | "table-export" {
  if (result.requiresReview || result.confidence === "Low") {
    return "review-queue";
  }
  return "table-export";
}