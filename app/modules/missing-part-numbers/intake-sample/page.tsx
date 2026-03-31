import ModuleShell from "@/components/module-shell";

export default async function MissingPartNumbersIntakeSamplePage() {
  const response = await fetch("/api/modules/missing-part-numbers/intake-sample", {
    cache: "no-store",
  });
  const data = await response.json();

  return (
    <ModuleShell
      eyebrow="Module Workspace"
      title="Missing Part Numbers Intake Sample"
      description="This page shows how a Protean-style input becomes a canonical case and decision for the missing part numbers module."
      backHref="/modules/missing-part-numbers"
      backLabel="Back to module"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Raw input</h3>
        <pre className="mt-3 text-sm text-slate-600">{JSON.stringify(data.raw, null, 2)}</pre>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Canonical case</h3>
        <pre className="mt-3 text-sm text-slate-600">{JSON.stringify(data.canonical, null, 2)}</pre>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Decision result</h3>
        <div className="mt-3 space-y-2">
          <p><strong>Action:</strong> {data.decision.action}</p>
          <p><strong>Reason:</strong> {data.decision.reason}</p>
        </div>
      </div>
    </ModuleShell>
  );
}