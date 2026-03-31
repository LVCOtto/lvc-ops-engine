import { IngestionAdapterDefinition } from "@/core/ingestion-adapter";

export const missingPartNumbersIngestionAdapters: IngestionAdapterDefinition[] = [
  {
    id: "access-export-adapter",
    name: "Access Export Adapter",
    sourceType: "access-export",
    moduleId: "missing-part-numbers",
    description: "Processes job data exported from Access database systems.",
    status: "Draft",
  },
  {
    id: "protean-scheduler-email-adapter",
    name: "Protean Scheduler Email Adapter",
    sourceType: "scheduler-email",
    moduleId: "missing-part-numbers",
    description: "Handles incoming emails from Protean scheduler with job details.",
    status: "Draft",
  },
];