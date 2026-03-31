export type ModuleDocumentReference = {
  id: string;
  moduleId: string;
  title: string;
  category: "Manual" | "Spreadsheet" | "Guide" | "Policy" | "Other";
  sourceType: "Local" | "Drive" | "Upload" | "URL";
  description: string;
  status: "Active" | "Draft" | "Archived";
};

export type ModuleDocumentGroup = {
  moduleId: string;
  documents: ModuleDocumentReference[];
};