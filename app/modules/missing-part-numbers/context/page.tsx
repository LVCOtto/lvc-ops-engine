import ModuleShell from "@/components/module-shell";
import StatusPill from "@/components/status-pill";
import { missingPartNumbersDocumentLibrary } from "@/modules/missing-part-numbers/document-library";
import ContextRepositoryManager from "@/components/context-repository-manager";
import ContextSearchConfig from "@/components/context-search-config";

export default function MissingPartNumbersContextStagePage() {
  return (
    <ModuleShell
      eyebrow="Module Stage"
      title="Missing Part Numbers · Context"
      description="Build a global context repository that improves AI analysis across all cases. Add general guidance, common knowledge, and reference materials."
      backHref="/modules/missing-part-numbers"
      backLabel="Back to module"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Context stage responsibilities</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
          <li>Build and maintain a modular context repository</li>
          <li>Add guidance, rules, and common knowledge as context modules</li>
          <li>Reference external documentation and knowledge bases</li>
          <li>Enable/disable modules to control what context the AI sees</li>
          <li>All enabled modules are used in every case analysis</li>
        </ul>
      </div>

      {/* Search & Efficiency Configuration */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-2">Search & Efficiency Settings</h3>
        <p className="text-slate-600 mb-6">
          Configure how the AI searches your context repository and manages token usage for cost optimization.
        </p>
        <ContextSearchConfig />
      </div>

      {/* Context Repository Manager */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-2">Global Context Repository</h3>
        <p className="text-slate-600 mb-6">
          Create reusable context modules that improve AI analysis. All enabled modules are automatically
          included in the AI prompt when analyzing ANY case.
        </p>
        <ContextRepositoryManager />
      </div>

      {/* Reference Library */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Reference library</h3>
        <p className="text-slate-600 mb-4">
          Organizational documents and resources
        </p>
        <div className="mt-4 space-y-4">
          {missingPartNumbersDocumentLibrary.map((doc) => (
            <div key={doc.id} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <h4 className="font-semibold text-slate-900">{doc.title}</h4>
                <div className="flex gap-2">
                  <StatusPill label={doc.category} tone="blue" />
                  <StatusPill label={doc.sourceType} tone="green" />
                  <StatusPill label={doc.status} tone="slate" />
                </div>
              </div>
              <p className="mt-2 text-sm text-slate-600">{doc.description}</p>
            </div>
          ))}
        </div>
      </div>
    </ModuleShell>
  );
}