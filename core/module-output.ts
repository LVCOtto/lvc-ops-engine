export type ModuleRunResult = {
  moduleId: string;
  caseId: string;
  summary: string;
  confidence: "High" | "Medium" | "Low";
  requiresReview: boolean;
  recommendations: string[];
  outputStatus: "Draft" | "Ready" | "Blocked";
};

export type MissingPartNumbersResult = ModuleRunResult & {
  suggestedParts: Array<{
    description: string;
    partNumber: string;
    confidence: "High" | "Medium" | "Low";
    notes: string;
  }>;
};
