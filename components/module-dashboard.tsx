"use client";

import { useState, useEffect } from "react";

interface ModuleMetrics {
  casesProcessed: number;
  successCount: number;
  failureCount: number;
  avgProcessingTime: number;
  pendingCount: number;
  totalRuns: number;
}

export default function ModuleDashboard() {
  const [metrics, setMetrics] = useState<ModuleMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    const loadMetrics = async () => {
      try {
        const response = await fetch("/api/modules/missing-part-numbers/metrics");
        const data = await response.json();

        if (!response.ok || !data.ok) {
          setError("Failed to load metrics");
          return;
        }

        setMetrics(data.metrics || null);
        setError(null);
      } catch (err) {
        setError("Network error loading metrics");
      } finally {
        setLoading(false);
      }
    };

    loadMetrics();

    if (autoRefresh) {
      const interval = setInterval(loadMetrics, 5000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  if (loading) {
    return <div className="text-slate-600">Loading metrics...</div>;
  }

  if (error) {
    return <div className="text-red-700 bg-red-50 p-4 rounded-lg">{error}</div>;
  }

  if (!metrics) {
    return <div className="text-slate-600">No metrics available yet.</div>;
  }

  const successRate =
    metrics.casesProcessed > 0
      ? Math.round((metrics.successCount / metrics.casesProcessed) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Module Metrics</h2>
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

      <div className="grid gap-4 md:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Cases Processed</p>
          <p className="mt-2 text-3xl font-semibold">{metrics.casesProcessed}</p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.pendingCount} pending
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Success Rate</p>
          <p className="mt-2 text-3xl font-semibold text-green-700">
            {successRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.successCount} success
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Failures</p>
          <p className={`mt-2 text-3xl font-semibold ${metrics.failureCount > 0 ? 'text-red-600' : 'text-slate-900'}`}>
            {metrics.failureCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">recent runs</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Avg Processing</p>
          <p className="mt-2 text-3xl font-semibold">
            {Math.round(metrics.avgProcessingTime / 1000)}s
          </p>
          <p className="mt-1 text-xs text-slate-500">per case</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Runs</p>
          <p className="mt-2 text-3xl font-semibold">{metrics.totalRuns}</p>
          <p className="mt-1 text-xs text-slate-500">module lifetime</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Performance Summary</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-700">Processing Pipeline</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              metrics.pendingCount === 0 ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
            }`}>
              {metrics.pendingCount === 0 ? 'Idle' : `${metrics.pendingCount} processing`}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-700">Overall Health</span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              successRate >= 95 ? 'bg-green-100 text-green-800' : 
              successRate >= 80 ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
            }`}>
              {successRate >= 95 ? 'Excellent' : 
               successRate >= 80 ? 'Good' : 'Needs Attention'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
