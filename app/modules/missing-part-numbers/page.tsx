"use client";

import { useEffect, useState } from "react";
import { missingPartNumbersModule } from "@/modules/missing-part-numbers/module.config";
import ModuleShell from "@/components/module-shell";
import ModuleStageCard from "@/components/module-stage-card";
import ModuleDashboard from "@/components/module-dashboard";
import { missingPartNumbersStages } from "@/modules/missing-part-numbers/stages";
import { MissingPartNumbersRunItem } from "@/modules/missing-part-numbers/run-store";

export default function MissingPartNumbersPage() {
  const [latestRun, setLatestRun] = useState<MissingPartNumbersRunItem | null>(null);

  useEffect(() => {
    async function loadLatestRun() {
      try {
        const resp = await fetch("/api/modules/missing-part-numbers/runs");
        const data = await resp.json();
        if (data.ok && data.runs && data.runs.length > 0) {
          const completed = data.runs.find((r: MissingPartNumbersRunItem) => r.run.status === "Completed" && r.result);
          if (completed) {
            setLatestRun(completed);
          }
        }
      } catch (err) {
        // Silently fail
      }
    }
    loadLatestRun();
  }, []);
  return (
    <ModuleShell
      eyebrow="Module Workspace"
      title={missingPartNumbersModule.name}
      description={missingPartNumbersModule.description}
      backHref="/modules"
      backLabel="Back to modules"
    >
      <ModuleDashboard />

      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-blue-900">Quick Access</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <a
            href="/modules/missing-part-numbers/input"
            className="rounded-lg bg-white border border-blue-200 p-4 hover:shadow-md transition text-left"
          >
            <p className="font-semibold text-blue-900">Submit Case</p>
            <p className="text-sm text-blue-800 mt-1">Create new case for parts analysis</p>
          </a>
          <a
            href="/modules/missing-part-numbers/cases"
            className="rounded-lg bg-white border border-blue-200 p-4 hover:shadow-md transition text-left"
          >
            <p className="font-semibold text-blue-900">View Cases</p>
            <p className="text-sm text-blue-800 mt-1">See all submitted cases</p>
          </a>
          <a
            href="/modules/missing-part-numbers/runs"
            className="rounded-lg bg-white border border-blue-200 p-4 hover:shadow-md transition text-left"
          >
            <p className="font-semibold text-blue-900">Processing Runs</p>
            <p className="text-sm text-blue-800 mt-1">Track AI analysis results</p>
            {latestRun && latestRun.result && (
              <div className="mt-2 text-xs text-blue-700 border-t border-blue-100 pt-2">
                <p><strong>Latest:</strong> {latestRun.result.summary.substring(0, 60)}...</p>
                <p className="mt-1"><strong>Confidence:</strong> {latestRun.result.confidence}</p>
              </div>
            )}
          </a>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold">Module Architecture</h2>
        <p className="mt-3 text-slate-700">
          This module is built as a staged processing flow with four key stages: Input for receiving and validating data, Context for holding reference materials, Engine for AI processing and decision logic, and Output for transforming results into operational exports.
        </p>
      </div>

      <div className="space-y-4">
        {missingPartNumbersStages.map((stage, idx) => (
          <ModuleStageCard key={stage.id} stage={stage} isLast={idx === missingPartNumbersStages.length - 1} />
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold">Processing Pipeline</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-4">
          <div>
            <p className="font-medium text-slate-900">Input</p>
            <p className="mt-1 text-sm text-slate-600">receives and calibrates incoming Protean data</p>
          </div>
          <div>
            <p className="font-medium text-slate-900">Context</p>
            <p className="mt-1 text-sm text-slate-600">contains the module's references and rules</p>
          </div>
          <div>
            <p className="font-medium text-slate-900">Engine</p>
            <p className="mt-1 text-sm text-slate-600">processes and decides on part suggestions</p>
          </div>
          <div>
            <p className="font-medium text-slate-900">Action / Output</p>
            <p className="mt-1 text-sm text-slate-600">determines final destination of results</p>
          </div>
        </div>
      </div>
    </ModuleShell>
  );
}