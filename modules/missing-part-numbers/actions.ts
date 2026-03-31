import { ModuleActionDefinition } from "@/core/module-actions";

export const missingPartNumbersActions: ModuleActionDefinition[] = [
  {
    id: "generate-part-suggestions",
    moduleId: "missing-part-numbers",
    name: "Generate Part Suggestions",
    description: "Analyze case details to suggest potential missing parts based on machine and issue notes.",
    mode: "Assisted",
    status: "Enabled",
    outputType: "Recommendation",
  },
  {
    id: "draft-quote-notes",
    moduleId: "missing-part-numbers",
    name: "Draft Quote Notes",
    description: "Create draft notes for quotation updates including identified parts and confidence levels.",
    mode: "Automatic",
    status: "Enabled",
    outputType: "Draft",
  },
  {
    id: "flag-human-review",
    moduleId: "missing-part-numbers",
    name: "Flag for Human Review",
    description: "Automatically flag cases requiring human review due to low confidence or ambiguity.",
    mode: "Automatic",
    status: "Enabled",
    outputType: "Internal Update",
  },
  {
    id: "prepare-parts-research-summary",
    moduleId: "missing-part-numbers",
    name: "Prepare Parts Research Summary",
    description: "Compile a summary of parts research findings for manual review and quotation preparation.",
    mode: "Manual",
    status: "Enabled",
    outputType: "Recommendation",
  },
];