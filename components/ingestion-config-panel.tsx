"use client";

import { useState, useEffect } from "react";
import { FileSource, IngestionConfig } from "@/core/ingestion-types";

interface IngestionConfigProps {
  onConfigUpdated?: () => void;
}

export default function IngestionConfigPanel({ onConfigUpdated }: IngestionConfigProps) {
  const [config, setConfig] = useState<IngestionConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newSource, setNewSource] = useState({
    id: "",
    name: "",
    path: "",
    format: "csv" as const,
    dirMonitored: false,
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [scanInterval, setScanInterval] = useState(12);
  const [autoProcess, setAutoProcess] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load configuration
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await fetch("/api/modules/missing-part-numbers/ingestion-config");
        const data = await response.json();
        if (data.ok && data.config) {
          setConfig(data.config);
          setScanInterval(data.config.scanIntervalHours);
          setAutoProcess(data.config.autoProcess);
        }
      } catch (err) {
        setError("Failed to load configuration");
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, []);

  const handleAddSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    if (!newSource.id || !newSource.name || !newSource.path) {
      setError("All fields are required");
      setSaving(false);
      return;
    }

    try {
      // Strip quotes from path (in case user pasted a path with quotes)
      const cleanPath = newSource.path.replace(/^["']|["']$/g, "").trim();
      
      const response = await fetch("/api/modules/missing-part-numbers/ingestion-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add-source",
          data: { ...newSource, path: cleanPath },
        }),
      });

      const data = await response.json();
      console.log("Add source response:", data);

      if (data.ok && data.config) {
        setConfig(data.config);
        setNewSource({
          id: "",
          name: "",
          path: "",
          format: "csv",
          dirMonitored: false,
        });
        setShowAddForm(false);
        onConfigUpdated?.();
      } else {
        setError(data.message || "Failed to add source");
      }
    } catch (err) {
      setError("Network error adding source");
      console.error("Error adding source:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveSource = async (sourceId: string) => {
    if (!confirm("Are you sure you want to remove this file source?")) return;

    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/modules/missing-part-numbers/ingestion-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "remove-source",
          data: { sourceId },
        }),
      });

      const data = await response.json();
      console.log("Remove source response:", data);

      if (data.ok && data.config) {
        setConfig(data.config);
        onConfigUpdated?.();
      } else {
        setError(data.message || "Failed to remove source");
      }
    } catch (err) {
      setError("Network error removing source");
      console.error("Error removing source:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSettings = async () => {
    setSaving(true);
    setError(null);

    try {
      const response = await fetch("/api/modules/missing-part-numbers/ingestion-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-settings",
          data: {
            scanIntervalHours: scanInterval,
            autoProcess,
          },
        }),
      });

      const data = await response.json();
      console.log("Update settings response:", data);
      
      if (data.ok && data.config) {
        setConfig(data.config);
        onConfigUpdated?.();
      } else {
        setError(data.message || "Failed to update settings");
      }
    } catch (err) {
      setError("Network error updating settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-slate-600">Loading configuration...</div>;
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Settings */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Scan Interval (hours)
            </label>
            <input
              type="number"
              value={scanInterval}
              onChange={(e) => setScanInterval(Number(e.target.value))}
              min="1"
              max="24"
              className="w-32 rounded-lg border border-slate-300 px-3 py-2 text-slate-900"
            />
            <p className="text-xs text-slate-500 mt-1">
              How often to scan files (12 = 2x per day)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="autoProcess"
              checked={autoProcess}
              onChange={(e) => setAutoProcess(e.target.checked)}
              className="rounded border-slate-300"
            />
            <label htmlFor="autoProcess" className="text-sm font-medium text-slate-900">
              Auto-process ingested rows through AI
            </label>
          </div>

          <button
            onClick={handleUpdateSettings}
            disabled={saving}
            className="inline-flex rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-slate-400 transition-colors"
          >
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </div>

      {/* File Sources */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">File Sources</h3>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700"
          >
            {showAddForm ? "Cancel" : "+ Add Source"}
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddSource} className="mb-6 p-4 bg-slate-50 rounded-lg space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-900 mb-1">
                Source ID
              </label>
              <input
                type="text"
                value={newSource.id}
                onChange={(e) => setNewSource({ ...newSource, id: e.target.value })}
                placeholder="e.g., source-1"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-1">
                Name
              </label>
              <input
                type="text"
                value={newSource.name}
                onChange={(e) => setNewSource({ ...newSource, name: e.target.value })}
                placeholder="e.g., Jobs File"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 mb-1">
                File Path
              </label>
              <input
                type="text"
                value={newSource.path}
                onChange={(e) => setNewSource({ ...newSource, path: e.target.value })}
                placeholder="e.g., /data/jobs.csv or /data/jobs/"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                required
              />
              <p className="text-xs text-slate-500 mt-1">
                Path to file or directory (for directory monitoring)
              </p>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="dirMonitored"
                checked={newSource.dirMonitored}
                onChange={(e) => setNewSource({ ...newSource, dirMonitored: e.target.checked })}
                className="rounded border-slate-300"
              />
              <label htmlFor="dirMonitored" className="text-sm font-medium text-slate-900">
                Monitor entire directory
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:bg-slate-400"
            >
              {saving ? "Adding..." : "Add Source"}
            </button>
          </form>
        )}

        <div className="space-y-2">
          {!config || !config.fileSources || config.fileSources.length === 0 ? (
            <p className="text-sm text-slate-500">No file sources configured yet.</p>
          ) : (
            config.fileSources.map((source) => (
              <div
                key={source.id}
                className="flex items-center justify-between p-3 rounded-lg border border-slate-200 bg-slate-50"
              >
                <div>
                  <p className="font-medium text-slate-900">{source.name}</p>
                  <p className="text-xs text-slate-600 font-mono">{source.path}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {source.format} • {source.dirMonitored ? "Directory" : "Single file"}
                  </p>
                  {source.lastScanTime && (
                    <p className="text-xs text-slate-500">
                      Last scan: {new Date(source.lastScanTime).toLocaleString()}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleRemoveSource(source.id)}
                  className="text-xs font-medium text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
