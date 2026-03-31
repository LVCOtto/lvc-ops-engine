import { ModuleBuildChecklist } from "@/core/module-checklist";

export const missingPartNumbersBuildChecklist: ModuleBuildChecklist = {
  moduleId: "missing-part-numbers",
  items: [
    { id: "module-registered", label: "Module registered", done: true },
    { id: "module-workspace-created", label: "Module workspace created", done: true },
    { id: "sample-queue-visible", label: "Sample queue visible", done: true },
    { id: "manual-intake-route-created", label: "Manual intake route created", done: true },
    { id: "ai-test-route-created", label: "AI test route created", done: true },
    { id: "run-history-added", label: "Run history added", done: true },
    { id: "metrics-added", label: "Metrics added", done: true },
    { id: "context-library-visible", label: "Context library visible", done: true },
    { id: "actions-visible", label: "Actions visible", done: true },
    { id: "real-persistence-not-yet-implemented", label: "Real persistence not yet implemented", done: false },
  ],
};