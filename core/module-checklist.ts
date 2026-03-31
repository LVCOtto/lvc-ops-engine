export type ModuleChecklistItem = {
  id: string;
  label: string;
  done: boolean;
};

export type ModuleBuildChecklist = {
  moduleId: string;
  items: ModuleChecklistItem[];
};