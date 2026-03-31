"use client";

import { useState, useEffect } from "react";
import { IngestionRecord, IngestionStats } from "@/core/ingestion-types";
import StatusPill from "./status-pill";

interface IngestionStatusProps {
  autoRefresh?: boolean;
}

export default function IngestionStatusPanel({ autoRefresh = true }: IngestionStatusProps) {
  const [records, setRecords] = useState<IngestionRecord[]>([]);
  const [stats, setStats] = useState<IngestionStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [filter, setFilter] = useState<"all" | "pending" | "processed" | "failed">("all");

  const loadStatus = async () => {
    try {
      const response = await fetch("/api/modules/missing-part-numbers/ingestion-status");
      const data = await response.json();
      if (data.ok) {
        setRecords(data.records || []);
        setStats(data.stats || null);
        setError(null);
      }
    } catch (err) {
      setError("Failed to load ingestion status");
    } finally {
      setLoading(false);
    }
  };

  const triggerScan = async () => {
    setScanning(true);
    try {
      const response = await fetch("/api/modules/missing-part-numbers/ingestion-scan", {
        method: "POST",
      });
      const data = await response.json();
      if (data.ok) {
        loadStatus();
      } else {
        setError(data.message || "Scan failed");
      }
    } catch (err) {
      setError("Network error triggering scan");
    } finally {
      setScanning(false);
    }
  };

  useEffect(() => {
    loadStatus();

    if (autoRefresh) {
      const interval = setInterval(loadStatus, 10000); // Refresh every 10 seconds
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const filteredRecords = records.filter((r) => {
    if (filter === "all") return true;
    return r.status === filter;
  });

  if (loading) {
    return <div className="text-slate-600">Loading ingestion status...</div>;
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Statistics */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Rows</p>
            <p className="mt-2 text-3xl font-semibold">{stats.totalRows}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Pending</p>
            <p className="mt-2 text-3xl font-semibold text-blue-600">{stats.rowsPending}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Processed</p>
            <p className="mt-2 text-3xl font-semibold text-green-600">{stats.rowsProcessed}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Failed</p>
            <p className="mt-2 text-3xl font-semibold text-red-600">{stats.rowsFailed}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Sources</p>
            <p className="mt-2 text-3xl font-semibold">{stats.totalFiles}</p>
          </div>
        </div>
      )}

      {stats?.nextScanTime && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm text-blue-900">
            <strong>Next scheduled scan:</strong> {new Date(stats.nextScanTime).toLocaleString()}
          </p>
        </div>
      )}

      {/* Manual Scan Button */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">Manual Scan</h3>
            <p className="text-sm text-slate-600">Trigger an immediate scan of all file sources</p>
          </div>
          <button
            onClick={triggerScan}
            disabled={scanning}
            className="inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:bg-slate-400 transition-colors"
          >
            {scanning ? "Scanning..." : "Scan Now"}
          </button>
        </div>
      </div>

      {/* Records List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Ingestion Records</h3>
          <div className="flex gap-2">
            {(["all", "pending", "processed", "failed"] as const).map((f) => (
              <button
                key={f}
                onClick={setFilter.bind(null, f)}
                className={`text-xs px-3 py-1 rounded ${
                  filter === f
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {f === "all" ? "All" : f.charAt(0).toUpperCase() + f.slice(1)}
                {stats && f !== "all" && (
                  <span className="ml-1">
                    (
                    {f === "pending"
                      ? stats.rowsPending
                      : f === "processed"
                      ? stats.rowsProcessed
                      : stats.rowsFailed}
                    )
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <p className="text-sm text-slate-500">No records found.</p>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredRecords.map((record) => (
              <div
                key={record.id}
                className="flex items-start justify-between p-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-slate-900">{record.jobNumber}</p>
                    <StatusPill label={record.status} />
                  </div>
                  <p className="text-xs text-slate-600">
                    {record.fileName} • Row {record.rowIndex}
                  </p>
                  {record.caseId && (
                    <p className="text-xs text-green-600 mt-1">Case: {record.caseId}</p>
                  )}
                  {record.error && (
                    <p className="text-xs text-red-600 mt-1">Error: {record.error}</p>
                  )}
                </div>
                <div className="text-right text-xs text-slate-500 pl-4">
                  {new Date(record.ingestedAt).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
