export type ModuleExportStatus = "Pending" | "Exported" | "Failed";

export type EmailDeliveryStatus = "Pending" | "Sent" | "Failed" | "Cancelled";

export type MissingPartNumbersExportRecord = {
  exportId: string;
  caseId: string;
  moduleId: "missing-part-numbers";
  jobNumber: string;
  machineText: string;
  summary: string;
  confidence: "High" | "Medium" | "Low";
  requiresReview: boolean;
  suggestedParts: Array<{
    description: string;
    partNumber: string;
    confidence: "High" | "Medium" | "Low";
    notes: string;
  }>;
  recommendations: string[];
  exportStatus: ModuleExportStatus;
  exportTarget: "review-queue" | "email-draft" | "table-export";
  createdAt: string;
  exportedAt?: string;
  error?: string;
  
  // Email delivery tracking (new fields)
  emailDeliveryStatus?: EmailDeliveryStatus;
  emailRecipient?: string;
  emailSentAt?: string;
  emailDeliveryError?: string;
  emailDeliveryAttempts?: number;
  emailMessageId?: string;
};