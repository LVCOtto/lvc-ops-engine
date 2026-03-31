import ModuleShell from "@/components/module-shell";
import StatusPill from "@/components/status-pill";
import { MissingPartNumbersExportRecord } from "@/core/export-record";

export default async function MissingPartNumbersExportsPage() {
  const response = await fetch("http://localhost:3000/api/modules/missing-part-numbers/exports", {
    cache: "no-store",
  });
  const data = await response.json();

  return (
    <ModuleShell
      eyebrow="Module Workspace"
      title="Missing Part Numbers Exports"
      description="This page shows the local export history and final output stage for the missing part numbers module."
      backHref="/modules/missing-part-numbers"
      backLabel="Back to module"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Export summary</h3>
        <p className="mt-2 text-slate-600">Total export records: {data.count}</p>
      </div>

      <div className="space-y-4">
        {data.exports.map((exp: MissingPartNumbersExportRecord) => (
          <div key={exp.exportId} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p><strong>Export ID:</strong> {exp.exportId}</p>
                <p><strong>Case ID:</strong> {exp.caseId}</p>
                <p><strong>Job Number:</strong> {exp.jobNumber}</p>
                <p><strong>Machine Text:</strong> {exp.machineText}</p>
                <p><strong>Export Status:</strong> <StatusPill label={exp.exportStatus} tone="slate" /></p>
                <p><strong>Export Target:</strong> <StatusPill label={exp.exportTarget} tone="blue" /></p>
                <p><strong>Confidence:</strong> <StatusPill label={exp.confidence} tone="amber" /></p>
                <p><strong>Requires Review:</strong> {exp.requiresReview ? "Yes" : "No"}</p>
                <p><strong>Created At:</strong> {new Date(exp.createdAt).toLocaleString()}</p>
                {exp.exportedAt && <p><strong>Exported At:</strong> {new Date(exp.exportedAt).toLocaleString()}</p>}
                {exp.error && <p><strong>Error:</strong> {exp.error}</p>}
              </div>
              <div>
                <p><strong>Summary:</strong> {exp.summary}</p>
                <p><strong>Suggested Parts:</strong> {exp.suggestedParts.length}</p>
                <p><strong>Recommendations:</strong> {exp.recommendations.length}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}