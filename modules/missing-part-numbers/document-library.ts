import { ModuleDocumentReference } from "@/core/module-documents";

export const missingPartNumbersDocumentLibrary: ModuleDocumentReference[] = [
  {
    id: "parts-manual-index",
    moduleId: "missing-part-numbers",
    title: "Parts Manual Index",
    category: "Manual",
    sourceType: "Local",
    description: "Comprehensive index of all available parts manuals for quick reference.",
    status: "Active",
  },
  {
    id: "machine-model-cross-reference",
    moduleId: "missing-part-numbers",
    title: "Machine Model Cross-Reference",
    category: "Spreadsheet",
    sourceType: "Drive",
    description: "Spreadsheet mapping machine models to compatible parts and configurations.",
    status: "Active",
  },
  {
    id: "quotation-guidance-notes",
    moduleId: "missing-part-numbers",
    title: "Quotation Guidance Notes",
    category: "Guide",
    sourceType: "Local",
    description: "Internal notes on quotation preparation and part identification best practices.",
    status: "Active",
  },
  {
    id: "fallback-web-lookup-rules",
    moduleId: "missing-part-numbers",
    title: "Fallback Web Lookup Rules",
    category: "Policy",
    sourceType: "URL",
    description: "Guidelines for web-based part lookups when local resources are insufficient.",
    status: "Draft",
  },
  {
    id: "engineer-note-interpretation-guide",
    moduleId: "missing-part-numbers",
    title: "Engineer Note Interpretation Guide",
    category: "Guide",
    sourceType: "Local",
    description: "Guide for interpreting engineer notes and translating them into part requirements.",
    status: "Active",
  },
];