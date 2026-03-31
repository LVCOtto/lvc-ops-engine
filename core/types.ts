export type ModuleStatus = "Draft" | "Active" | "Disabled";

export type CaseStatus =
  | "New"
  | "Queued"
  | "Processing"
  | "Awaiting Review"
  | "Completed"
  | "Failed";

export type ModuleDefinition = {
  id: string;
  name: string;
  description: string;
  department: string;
  status: ModuleStatus;
  route: string;
};

export type MissingPartNumberCase = {
  id: string;
  quoteRef: string;
  machine: string;
  issue: string;
  notes: string;
  status: CaseStatus;
  confidenceHint: string;
};
