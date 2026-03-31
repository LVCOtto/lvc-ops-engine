export type ModuleRunState = {
  runId: string;
  moduleId: string;
  caseId: string;
  status: "Queued" | "Running" | "Completed" | "Failed";
  startedAt: string;
  completedAt?: string;
  error?: string;
};

export function createModuleRunState(moduleId: string, caseId: string): ModuleRunState {
  return {
    runId: `RUN-${Date.now()}`,
    moduleId,
    caseId,
    status: "Queued",
    startedAt: new Date().toISOString(),
  };
}
