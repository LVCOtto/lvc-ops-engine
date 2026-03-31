export type LiveLogStage = "Input" | "Context" | "Engine" | "Action / Output";
export type LiveLogStatus = "Received" | "Normalised" | "Accepted" | "Skipped" | "Awaiting Review" | "Processing" | "Completed" | "Exported" | "Failed";

export type LiveLogEntry = {
  id: string;
  caseId: string;
  jobNumber?: string;
  machineText?: string;
  stage: LiveLogStage;
  status: LiveLogStatus;
  detail: string;
  confidence?: "High" | "Medium" | "Low" | "Pending";
  reviewRequired?: boolean;
  updatedAt: string;
};