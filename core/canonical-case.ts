import { ProteanExistingPart } from "./protean-intake";

export type CanonicalCaseStatus =
  | "New"
  | "Queued"
  | "Processing"
  | "Awaiting Review"
  | "Completed"
  | "Skipped"
  | "Failed";

export type MissingPartNumbersCanonicalCase = {
  caseId: string;
  moduleId: "missing-part-numbers";
  sourceType: "access-export" | "scheduler-email";
  importBatchId: string;
  externalMessageId?: string;
  receivedAt: string;
  jobNumber: string;
  equipmentId?: string;
  equipmentSequence?: string;
  make: string;
  model: string;
  machineText: string;
  engineerNotes: string;
  existingParts: ProteanExistingPart[];
  customerName?: string;
  siteName?: string;
  status: CanonicalCaseStatus;
};