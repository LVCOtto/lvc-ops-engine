import { ModuleStageDefinition } from "@/core/module-stage";

export const missingPartNumbersStages: ModuleStageDefinition[] = [
  {
    id: "input",
    moduleId: "missing-part-numbers",
    title: "Input",
    shortDescription: "Receive, normalise, validate, and accept incoming Protean data.",
    status: "Configured",
    href: "/modules/missing-part-numbers/input",
    summaryItems: [
      "Protean-style intake model",
      "Canonical case format",
      "Decision gate",
    ],
  },
  {
    id: "context",
    moduleId: "missing-part-numbers",
    title: "Context",
    shortDescription: "Hold the manuals, rules, mappings, and references used by the module.",
    status: "Configured",
    href: "/modules/missing-part-numbers/context",
    summaryItems: [
      "Document library",
      "Guidance notes",
      "Fallback lookup rules",
    ],
  },
  {
    id: "engine",
    moduleId: "missing-part-numbers",
    title: "Engine",
    shortDescription: "Process the case, apply rules, run AI, and generate structured results.",
    status: "Configured",
    href: "/modules/missing-part-numbers/engine",
    summaryItems: [
      "Decision logic",
      "AI prompt and test run",
      "Run history and metrics",
    ],
  },
  {
    id: "output",
    moduleId: "missing-part-numbers",
    title: "Action / Output",
    shortDescription: "Transform results into review items, exports, and final operational outputs.",
    status: "Configured",
    href: "/modules/missing-part-numbers/output",
    summaryItems: [
      "Export target decision",
      "Export history",
      "Review queue direction",
    ],
  },
];