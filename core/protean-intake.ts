export type ProteanExistingPart = {
  partNumber: string;
  description?: string;
  quantity?: number;
};

export type ProteanMissingPartNumbersRawInput = {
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
};