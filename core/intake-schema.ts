export type BaseCaseIntake = {
  caseId: string;
  moduleId: string;
  source: string;
  receivedAt: string;
  title: string;
  rawText: string;
  status: "New" | "Queued" | "Processing" | "Awaiting Review" | "Completed" | "Failed";
};

export type MissingPartNumbersIntake = BaseCaseIntake & {
  jobNumber: string;
  makeModel: string;
  equipmentNumber: string;
  equipmentNotes: string;
  generalNotes: string;
  
  // Legacy fields (deprecated, kept for backward compatibility)
  quoteRef?: string;
  machine?: string;
  make?: string;
  model?: string;
  serialNumber?: string;
  engineerNotes?: string;
  attachments?: string[];
};
