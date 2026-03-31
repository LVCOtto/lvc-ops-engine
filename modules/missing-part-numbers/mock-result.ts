import { MissingPartNumbersResult } from "@/core/module-output";

export const mockMissingPartNumbersResult: MissingPartNumbersResult = {
  moduleId: "missing-part-numbers",
  caseId: "CASE-MPN-001",
  summary:
    "Potential part matches identified from engineer notes, but several items remain ambiguous and should be reviewed.",
  confidence: "Low",
  requiresReview: true,
  recommendations: [
    "Check official parts diagram for top board confirmation.",
    "Verify whether transport wheel assembly is sold complete or split into sub-parts.",
    "Confirm dirty tank filter variant against machine serial if available.",
  ],
  outputStatus: "Draft",
  suggestedParts: [
    {
      description: "Dirty tank filter",
      partNumber: "UNKNOWN",
      confidence: "Low",
      notes: "Referenced in notes but exact part not yet confirmed.",
    },
    {
      description: "Squeegee castor wheel",
      partNumber: "UNKNOWN",
      confidence: "Medium",
      notes: "Likely multiple required; engineer specified 3.",
    },
    {
      description: "Rear transport wheel",
      partNumber: "UNKNOWN",
      confidence: "Low",
      notes: "Need diagram confirmation.",
    },
  ],
};
