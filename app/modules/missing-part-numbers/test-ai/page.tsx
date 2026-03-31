"use client";

import { useState } from "react";
import ModuleShell from "@/components/module-shell";
import { ModuleRunState } from "@/core/module-runner";
import { MissingPartNumbersResult } from "@/core/module-output";
import Link from "next/link";

interface TestStep {
  name: string;
  passed: boolean;
  duration: number;
  error?: string;
}

export default function MissingPartNumbersTestAiPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<MissingPartNumbersResult | null>(null);
  const [runStatus, setRunStatus] = useState<ModuleRunState | null>(null);
  const [testResults, setTestResults] = useState<{
    ok: boolean;
    steps: TestStep[];
    totalTime: number;
    message: string;
  } | null>(null);
  const [testLoading, setTestLoading] = useState(false);

  const runFullTests = async () => {
    setTestLoading(true);
    setError(null);
    setTestResults(null);

    try {
      const response = await fetch("/api/modules/missing-part-numbers/test", {
        method: "POST",
      });
      const data = await response.json();
      setTestResults(data);
      if (!data.ok) {
        setError("Some tests failed");
      }
    } catch (err) {
      setError("Failed to run tests: " + (err instanceof Error ? err.message : "Unknown error"));
    } finally {
      setTestLoading(false);
    }
  };

  const runTest = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/modules/missing-part-numbers/process", {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setError(data.message || "AI test failed");
      } else {
        setResult(data.result);
        setRunStatus(data.run || null);
      }
    } catch (_err) {
      setError("Network or server error while running AI test");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModuleShell
      eyebrow="Module"
      title="Missing Part Numbers · Testing"
      description="Run automated tests and live AI processing tests for the module."
      backHref="/modules/missing-part-numbers"
      backLabel="Back to module"
    >
      <div className="space-y-6">
        {/* End-to-End Tests */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-2">Module Validation Suite</h3>
          <p className="text-slate-600 mb-4">
            Comprehensive tests checking OpenAI integration, data flow, and result generation.
          </p>
          <button
            onClick={runFullTests}
            disabled={testLoading}
            className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
          >
            {testLoading ? "Running tests..." : "Run Full Test Suite"}
          </button>
        </div>

        {/* Test Results */}
        {testResults && (
          <div className={`rounded-2xl border shadow-sm p-6 ${
            testResults.ok
              ? "border-green-200 bg-green-50"
              : "border-red-200 bg-red-50"
          }`}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className={`text-lg font-semibold ${
                  testResults.ok ? "text-green-900" : "text-red-900"
                }`}>
                  {testResults.ok ? "✓ All Tests Passed" : "✗ Tests Failed"}
                </p>
                <p className={`text-sm mt-1 ${
                  testResults.ok ? "text-green-800" : "text-red-800"
                }`}>
                  {testResults.message}
                </p>
              </div>
              <span className={`text-sm font-mono px-3 py-1 rounded ${
                testResults.ok
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}>
                {(testResults.totalTime / 1000).toFixed(2)}s
              </span>
            </div>

            <div className="space-y-2 border-t border-current border-opacity-20 pt-4">
              {testResults.steps.map((step, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    step.passed ? "bg-opacity-50" : "bg-red-100/50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`text-lg ${
                      step.passed ? "text-green-600" : "text-red-600"
                    }`}>
                      {step.passed ? "✓" : "✗"}
                    </span>
                    <div>
                      <p className="font-medium text-slate-900">{step.name}</p>
                      {step.error && (
                        <p className="text-sm text-red-700 mt-1">{step.error}</p>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-slate-500 font-mono">
                    {step.duration}ms
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Processing Test */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-2">Live AI Processing</h3>
          <p className="text-slate-600 mb-4">
            Run the AI processor on sample data to inspect output quality.
          </p>
          <button
            onClick={runTest}
            disabled={loading}
            className="rounded-lg bg-slate-900 px-6 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Processing..." : "Run AI Test"}
          </button>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
            <p className="text-red-900 font-semibold">Error</p>
            <p className="text-red-700 mt-2">{error}</p>
          </div>
        )}

        {result && (
          <div className="rounded-2xl border border-green-200 bg-green-50 p-6 shadow-sm space-y-4">
            <h3 className="text-lg font-semibold text-green-900">AI Output</h3>
            
            <div>
              <p className="font-medium text-slate-900">Summary</p>
              <p className="text-slate-700 mt-1">{result.summary}</p>
            </div>

            <div className="flex items-center gap-4">
              <div>
                <p className="text-sm text-slate-600">Confidence</p>
                <p className={`font-semibold ${
                  result.confidence === "High" ? "text-green-700" :
                  result.confidence === "Medium" ? "text-yellow-700" :
                  "text-red-700"
                }`}>
                  {result.confidence}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Review Required</p>
                <p className="font-semibold text-slate-900">
                  {result.requiresReview ? "Yes" : "No"}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Output Status</p>
                <p className="font-semibold text-slate-900">{result.outputStatus}</p>
              </div>
            </div>

            {result.recommendations && result.recommendations.length > 0 && (
              <div>
                <p className="font-medium text-slate-900">Recommendations</p>
                <ul className="list-disc pl-5 mt-2 space-y-1 text-slate-700">
                  {result.recommendations.map((r: string, idx: number) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.suggestedParts && result.suggestedParts.length > 0 && (
              <div>
                <p className="font-medium text-slate-900 mb-2">Suggested Parts</p>
                <div className="space-y-2">
                  {result.suggestedParts.map((part, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-200 bg-white p-3"
                    >
                      <p className="font-medium text-slate-900">{part.description}</p>
                      <p className="text-sm text-slate-600">
                        Part: {part.partNumber}{" "}
                        <span className={`ml-2 px-2 py-0.5 rounded text-xs font-medium ${
                          part.confidence === "High" ? "bg-green-100 text-green-800" :
                          part.confidence === "Medium" ? "bg-yellow-100 text-yellow-800" :
                          "bg-red-100 text-red-800"
                        }`}>
                          {part.confidence}
                        </span>
                      </p>
                      {part.notes && (
                        <p className="text-sm text-slate-600 mt-1">{part.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {runStatus && (
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">Run Details</h3>
            <div className="space-y-2 text-sm">
              <p><strong>Run ID:</strong> {runStatus.runId}</p>
              <p><strong>Status:</strong> {runStatus.status}</p>
              <p><strong>Started:</strong> {new Date(runStatus.startedAt).toLocaleString()}</p>
              {runStatus.completedAt && (
                <p>
                  <strong>Duration:</strong>{" "}
                  {Math.round(
                    (Date.parse(runStatus.completedAt) - Date.parse(runStatus.startedAt)) / 1000
                  )}s
                </p>
              )}
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-3">Next Steps</h3>
          <ul className="space-y-2 text-slate-700">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-semibold mt-0.5">→</span>
              <div>
                <p className="font-medium">Try the intake form</p>
                <Link href="/modules/missing-part-numbers/input" className="text-blue-600 underline text-sm">
                  Go to Input stage
                </Link>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-semibold mt-0.5">→</span>
              <div>
                <p className="font-medium">View all run history</p>
                <Link href="/modules/missing-part-numbers/runs" className="text-blue-600 underline text-sm">
                  Go to Runs
                </Link>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </ModuleShell>
  );
}
