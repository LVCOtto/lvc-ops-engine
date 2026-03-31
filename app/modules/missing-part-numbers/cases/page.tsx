"use client";

import { useEffect, useState } from "react";
import ModuleShell from "@/components/module-shell";
import StatusPill from "@/components/status-pill";
import { MissingPartNumbersIntake } from "@/core/intake-schema";

export default function MissingPartNumbersCasesPage() {
  const [cases, setCases] = useState<MissingPartNumbersIntake[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCases() {
      setLoading(true);
      setError(null);

      try {
        const resp = await fetch("/api/modules/missing-part-numbers/cases");
        const data = await resp.json();
        if (!resp.ok || !data.ok) {
          setError(data.message || "Failed to load cases");
        } else {
          setCases(data.cases || []);
        }
      } catch (_err) {
        setError("Network error loading cases");
      } finally {
        setLoading(false);
      }
    }

    loadCases();
  }, []);

  return (
    <ModuleShell
      eyebrow="Module Workspace"
      title="Submitted Cases"
      description="View all cases submitted to the Missing Part Numbers module."
      backHref="/modules/missing-part-numbers"
      backLabel="Back to module"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {loading && <p className="text-slate-600">Loading cases...</p>}
        {error && <p className="text-red-700 font-medium">{error}</p>}

        {!loading && !error && cases.length === 0 && (
          <p className="text-slate-600 italic">No cases submitted yet. Go to Input stage to submit a case.</p>
        )}

        {!loading && !error && cases.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Found {cases.length} case{cases.length !== 1 ? "s" : ""}
            </p>
            <div className="space-y-3">
              {cases.map((caseItem) => (
                <div
                  key={caseItem.caseId}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-4 hover:bg-slate-100 transition"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-slate-900">{caseItem.title}</h4>
                        <span className="inline-block px-2 py-1 rounded bg-slate-200 text-xs text-slate-700">
                          {caseItem.status}
                        </span>
                      </div>
                      <div className="text-sm text-slate-600 space-y-1">
                        <p>
                          <span className="font-medium">Job:</span> {caseItem.jobNumber || caseItem.quoteRef || "—"}
                        </p>
                        <p>
                          <span className="font-medium">Machine:</span> {caseItem.makeModel || caseItem.machine || "—"}
                        </p>
                        <p>
                          <span className="font-medium">Equipment:</span> {caseItem.equipmentNumber || caseItem.serialNumber || "—"}
                        </p>
                        <p>
                          <span className="font-medium">Source:</span> {caseItem.source}
                        </p>
                        <p>
                          <span className="font-medium">Submitted:</span>{" "}
                          {new Date(caseItem.receivedAt).toLocaleString()}
                        </p>
                      </div>

                      {caseItem.equipmentNotes && (
                        <div className="mt-3 rounded bg-white border border-slate-200 p-2 text-xs text-slate-700">
                          <p className="font-medium text-slate-900 mb-1">Equipment Notes:</p>
                          <p className="break-words">{caseItem.equipmentNotes}</p>
                        </div>
                      )}

                      {caseItem.generalNotes && (
                        <div className="mt-2 rounded bg-white border border-slate-200 p-2 text-xs text-slate-700">
                          <p className="font-medium text-slate-900 mb-1">General Notes:</p>
                          <p className="break-words">{caseItem.generalNotes}</p>
                        </div>
                      )}
                    </div>

                    <div className="text-right text-xs text-slate-500">
                      <p className="font-mono">{caseItem.caseId}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ModuleShell>
  );
}
