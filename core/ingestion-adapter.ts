export type IngestionAdapterDefinition = {
  id: string;
  name: string;
  sourceType: "access-export" | "scheduler-email";
  moduleId: string;
  description: string;
  status: "Draft" | "Active" | "Disabled";
};

export type IngestionAdapterRunSummary = {
  adapterId: string;
  sourceType: "access-export" | "scheduler-email";
  receivedCount: number;
  acceptedCount: number;
  skippedCount: number;
  reviewCount: number;
  failedCount: number;
  ranAt: string;
};