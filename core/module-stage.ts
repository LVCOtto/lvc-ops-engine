export type ModuleStageId = "input" | "context" | "engine" | "output";

export type ModuleStageStatus = "Draft" | "Configured" | "Active";

export type ModuleStageDefinition = {
  id: ModuleStageId;
  moduleId: string;
  title: string;
  shortDescription: string;
  status: ModuleStageStatus;
  href: string;
  summaryItems: string[];
};