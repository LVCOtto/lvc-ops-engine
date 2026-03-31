export type MissingPartNumbersFormInput = {
  // Template fields matching ingestion format
  jobNumber: string;
  makeModel: string;
  equipmentNumber: string;
  equipmentNotes: string;
  generalNotes: string;
  
  // Legacy fields (kept for backward compatibility)
  quoteRef?: string;
  machine?: string;
  make?: string;
  model?: string;
  serialNumber?: string;
  engineerNotes?: string;
  rawText?: string;
};

export const emptyMissingPartNumbersFormInput: MissingPartNumbersFormInput = {
  jobNumber: "",
  makeModel: "",
  equipmentNumber: "",
  equipmentNotes: "",
  generalNotes: "",
};
