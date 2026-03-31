import { MissingPartNumbersResult } from "@/core/module-output";

export type MissingPartNumbersAiResponse = {
  summary: string;
  confidence: "High" | "Medium" | "Low";
  requiresReview: boolean;
  recommendations: string[];
  suggestedParts: Array<{
    description: string;
    partNumber: string;
    confidence: "High" | "Medium" | "Low";
    notes: string;
  }>;
};

export function convertAiResponseToModuleResult(
  caseId: string,
  ai: MissingPartNumbersAiResponse
): MissingPartNumbersResult {
  return {
    moduleId: "missing-part-numbers",
    caseId,
    summary: ai.summary,
    confidence: ai.confidence,
    requiresReview: ai.requiresReview,
    recommendations: ai.recommendations,
    outputStatus: ai.requiresReview ? "Draft" : "Ready",
    suggestedParts: ai.suggestedParts,
  };
}
