"use client";

import { useState, useEffect } from "react";
import { MissingPartNumbersRunItem } from "@/modules/missing-part-numbers/run-store";
import StatusPill from "./status-pill";

interface ResultsDisplayProps {
  caseId?: string;
}

export default function MissingPartNumbersResultsDisplay({
  caseId,
}: ResultsDisplayProps) {
  const [results, setResults] = useState<MissingPartNumbersRunItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    const loadResults = async () => {
      try {
        const response = await fetch("/api/modules/missing-part-numbers/runs");
        const data = await response.json();

        if (!response.ok || !data.ok) {
          setError("Failed to load results");
          return;
        }

        let items = data.runs || [];
        if (caseId) {
          items = items.filter((item: MissingPartNumbersRunItem) => item.run.caseId === caseId);
        }

        setResults(items);
        setError(null);
      } catch (err) {
        setError("Network error loading results");
      } finally {
        setLoading(false);
      }
    };

    loadResults();

    if (autoRefresh) {
      const interval = setInterval(loadResults, 3000);
      return () => clearInterval(interval);
    }
  }, [caseId, autoRefresh]);

  if (loading) {
    return <div className="text-slate-600">Loading results...</div>;
  }

  if (error) {
    return <div className="text-red-700 bg-red-50 p-4 rounded-lg">{error}</div>;
  }

  if (results.length === 0) {
    return <div className="text-slate-600">No results available yet.</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Latest Results</h3>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
            className="rounded border-slate-300"
          />
          Auto-refresh
        </label>
      </div>

      {results.map((item) => (
        <div
          key={item.run.runId}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <p className="text-sm font-medium text-slate-500">
                  Case: {item.run.caseId}
                </p>
                <StatusPill label={item.run.status} />
              </div>
              <p className="text-xs text-slate-500">
                Run ID: {item.run.runId}
              </p>
            </div>
            <div className="text-right text-sm text-slate-600">
              <p>
                Duration:{" "}
                {item.run.completedAt
                  ? `${Math.round(
                      (Date.parse(item.run.completedAt) -
                        Date.parse(item.run.startedAt)) /
                        1000
                    )}s`
                  : "-"}
              </p>
              <p className="text-xs">
                {new Date(item.run.startedAt).toLocaleTimeString()}
              </p>
            </div>
          </div>

          {item.run.status === "Completed" && item.result && (
            <div className="space-y-4 border-t border-slate-200 pt-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-slate-900">Summary</h4>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      item.result.confidence === "High"
                        ? "bg-green-100 text-green-800"
                        : item.result.confidence === "Medium"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {item.result.confidence} Confidence
                  </span>
                </div>
                <p className="text-slate-700">{item.result.summary}</p>
              </div>

              {item.result.recommendations.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">
                    Recommendations
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-slate-700">
                    {item.result.recommendations.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

              {item.result.suggestedParts.length > 0 && (
                <div>
                  <h4 className="font-semibold text-slate-900 mb-2">
                    Suggested Parts
                  </h4>
                  <div className="grid gap-3">
                    {item.result.suggestedParts.map((part, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <div>
                            <p className="font-medium text-slate-900">
                              {part.description}
                            </p>
                            <p className="text-sm text-slate-600">
                              Part: {part.partNumber}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-medium px-2 py-1 rounded ${
                              part.confidence === "High"
                                ? "bg-green-100 text-green-800"
                                : part.confidence === "Medium"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {part.confidence}
                          </span>
                        </div>
                        {part.notes && (
                          <p className="text-sm text-slate-600">{part.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex items-center gap-4">
                <div className="text-sm">
                  <p className="text-slate-600">
                    Requires Review:{" "}
                    <span className="font-semibold text-slate-900">
                      {item.result.requiresReview ? "Yes" : "No"}
                    </span>
                  </p>
                </div>
                <div className="text-sm">
                  <p className="text-slate-600">
                    Output Status:{" "}
                    <span
                      className={`font-semibold ${
                        item.result.outputStatus === "Ready"
                          ? "text-green-700"
                          : "text-blue-700"
                      }`}
                    >
                      {item.result.outputStatus}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {item.run.status === "Failed" && item.run.error && (
            <div className="border-t border-slate-200 pt-4">
              <p className="text-red-700 font-medium">Error</p>
              <p className="text-sm text-red-600 mt-1">{item.run.error}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
