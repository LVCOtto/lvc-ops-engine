import ModuleShell from "@/components/module-shell";
import Link from "next/link";

export default async function MissingPartNumbersEngineStagePage() {
  const response = await fetch("http://localhost:3000/api/modules/missing-part-numbers/process-status", {
    cache: "no-store",
  });
  const data = await response.json();

  return (
    <ModuleShell
      eyebrow="Module Stage"
      title="Missing Part Numbers · Engine"
      description="This stage contains the core logic and AI processing used to interpret case data and generate structured results with confidence levels and human review flags."
      backHref="/modules/missing-part-numbers"
      backLabel="Back to module"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Engine responsibilities</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
          <li>Apply decision rules to accepted cases</li>
          <li>Run AI prompt against machine details and engineer notes</li>
          <li>Generate confidence scores for suggested parts</li>
          <li>Determine human review requirements based on confidence thresholds</li>
          <li>Track run history and performance metrics</li>
        </ul>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Processing readiness</h3>
        <div className="mt-4 space-y-2">
          <p><strong>OpenAI configured:</strong> {data.openAiConfigured ? "Yes" : "No"}</p>
          <p><strong>Ready to process:</strong> {data.readyToProcess ? "Yes" : "No"}</p>
          <p><strong>Message:</strong> {data.message}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Engine controls</h3>
        <div className="mt-4 flex gap-3">
          <Link
            href="/modules/missing-part-numbers/test-ai"
            className="inline-flex rounded-lg bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Open AI test view
          </Link>
          <Link
            href="/modules/missing-part-numbers/runs"
            className="inline-flex rounded-lg bg-emerald-900 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            View run history
          </Link>
        </div>
      </div>
    </ModuleShell>
  );
}