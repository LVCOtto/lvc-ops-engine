"use client";

import { useEffect, useState } from "react";
import ModuleShell from "@/components/module-shell";
import StatusPill from "@/components/status-pill";
import { MissingPartNumbersRunItem } from "@/modules/missing-part-numbers/run-store";

export default function MissingPartNumbersRunsPage() {
  const [runs, setRuns] = useState<MissingPartNumbersRunItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryingCaseId, setRetryingCaseId] = useState<string | null>(null);
  const [retryError, setRetryError] = useState<string | null>(null);

  useEffect(() => {
    loadRuns();
  }, []);

  async function loadRuns() {
    setLoading(true);
    setError(null);

    try {
      const resp = await fetch("/api/modules/missing-part-numbers/runs");
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        setError(data.message || "Failed to load run history");
      } else {
        setRuns(data.runs || []);
      }
    } catch (_err) {
      setError("Network error loading runs");
    } finally {
      setLoading(false);
    }
  }

  async function handleRetry(caseId: string) {
    setRetryingCaseId(caseId);
    setRetryError(null);

    try {
      const resp = await fetch("/api/modules/missing-part-numbers/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caseId }),
      });

      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        setRetryError(data.message || "Retry failed");
      } else {
        // Reload runs to show the new result
        await loadRuns();
      }
    } catch (_err) {
      setRetryError("Network error during retry");
    } finally {
      setRetryingCaseId(null);
    }
  }

  return (
    <ModuleShell
      eyebrow="Module Workspace"
      title="Missing Part Numbers Runs"
      description="Review recent runs and their status for the Missing Part Numbers module."
      backHref="/modules/missing-part-numbers"
      backLabel="Back to module"
    >
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm mb-6">
        <p className="text-sm text-amber-900">
          <strong>⚠️ Test Mode:</strong> OpenAI API key not configured. Runs will return mock results for testing the workflow. Configure <code className="bg-amber-100 px-2 py-1 rounded text-xs">OPENAI_API_KEY</code> in <code className="bg-amber-100 px-2 py-1 rounded text-xs">.env.local</code> to enable real AI analysis.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {loading && <p>Loading runs...</p>}
        {error && <p className="text-red-700">{error}</p>}

        {!loading && !error && runs.length === 0 && <p>No runs found yet.</p>}

        {!loading && !error && runs.length > 0 && (
          <div className="space-y-4">
            {retryError && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {retryError}
              </div>
            )}
            {runs.map((run) => (
              <div key={run.run.runId} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p><strong>Run ID:</strong> {run.run.runId}</p>
                    <p><strong>Case ID:</strong> {run.run.caseId}</p>
                    <p><strong>Started:</strong> {new Date(run.run.startedAt).toLocaleString()}</p>
                    <p><strong>Duration:</strong> {run.run.completedAt ? `${Math.round((Date.parse(run.run.completedAt) - Date.parse(run.run.startedAt)) / 1000)}s` : "-"}</p>
                  </div>
                  <StatusPill label={run.run.status} />
                </div>
                {run.run.status === "Completed" && run.result && (
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <p className="font-semibold text-green-900">Summary</p>
                      <p className="text-green-800 mt-1">{run.result.summary}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p><strong>Output Status:</strong> {run.result.outputStatus}</p>
                      </div>
                      <div>
                        <p><strong>Confidence:</strong> {run.result.confidence}</p>
                      </div>
                      <div>
                        <p><strong>Requires Review:</strong> {String(run.result.requiresReview)}</p>
                      </div>
                    </div>
                    {run.result.recommendations && run.result.recommendations.length > 0 && (
                      <div>
                        <p className="font-semibold mb-1">Recommendations:</p>
                        <ul className="list-disc list-inside text-slate-700 space-y-1">
                          {run.result.recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {run.result.suggestedParts && run.result.suggestedParts.length > 0 && (
                      <div>
                        <p className="font-semibold mb-2">Suggested Parts:</p>
                        <div className="space-y-2">
                          {run.result.suggestedParts.map((part, idx) => (
                            <div key={idx} className="bg-blue-50 border border-blue-200 rounded p-2">
                              <p className="font-medium text-blue-900">{part.partNumber}</p>
                              <p className="text-sm text-blue-800">{part.description}</p>
                              <p className="text-xs text-blue-700 mt-1">Confidence: {part.confidence}{part.notes ? ` • ${part.notes}` : ""}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {run.run.status === "Failed" && run.run.error && (
                  <div className="mt-3 space-y-3">
                    <div className="text-sm text-red-700"><strong>Error:</strong> {run.run.error}</div>
                    <button
                      onClick={() => handleRetry(run.run.caseId)}
                      disabled={retryingCaseId === run.run.caseId}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium text-sm hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                    >
                      {retryingCaseId === run.run.caseId ? "Retrying..." : "Retry"}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </ModuleShell>
  );
}
