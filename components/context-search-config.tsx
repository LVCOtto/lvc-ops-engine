"use client";

import { useState, useEffect } from "react";
import type { SearchConfig } from "@/core/context-search";
import { defaultSearchConfig } from "@/core/context-search";

interface ContextSearchConfigProps {}

export default function ContextSearchConfig({}: ContextSearchConfigProps) {
  const [localConfig, setLocalConfig] = useState<Partial<SearchConfig>>({
    ...defaultSearchConfig,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Load config on mount
  useEffect(() => {
    loadConfig();
  }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        "/api/modules/missing-part-numbers/search-config"
      );
      const data = await response.json();
      if (data.ok && data.config) {
        setLocalConfig(data.config);
      }
    } catch (err) {
      setError("Failed to load search config");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = async (key: keyof SearchConfig, value: any) => {
    const updated = { ...localConfig, [key]: value };
    setLocalConfig(updated);
    setSaved(false);

    // Auto-save after a brief delay
    setTimeout(() => {
      saveConfig(updated);
    }, 500);
  };

  const saveConfig = async (config: Partial<SearchConfig>) => {
    try {
      const response = await fetch(
        "/api/modules/missing-part-numbers/search-config",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update",
            config,
          }),
        }
      );

      const data = await response.json();
      if (data.ok) {
        setSaved(true);
        setError(null);
        setTimeout(() => setSaved(false), 2000);
      } else {
        setError(data.message || "Failed to save config");
      }
    } catch (err) {
      setError("Network error saving config");
    }
  };

  const handleReset = async () => {
    if (!confirm("Reset search config to defaults?")) return;

    try {
      const response = await fetch(
        "/api/modules/missing-part-numbers/search-config",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "reset",
          }),
        }
      );

      const data = await response.json();
      if (data.ok && data.config) {
        setLocalConfig(data.config);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch (err) {
      setError("Failed to reset config");
    }
  };

  if (loading) {
    return <p className="text-slate-600">Loading search config...</p>;
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 space-y-6">
      <div>
        <h4 className="font-semibold text-slate-900 mb-2">Search & Efficiency Settings</h4>
        <p className="text-sm text-slate-600 mb-4">
          Configure how the AI searches your context repository and manages token usage
        </p>
      </div>

      {/* Token Budget */}
      <div className="rounded-lg bg-slate-50 p-4 space-y-4 border border-slate-200">
        <div className="flex items-start justify-between">
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-1">
              Max Context Tokens
            </label>
            <p className="text-xs text-slate-600">
              Maximum tokens to include (Note: Higher = Better for part number extraction)
            </p>
          </div>
          <input
            type="number"
            min="1000"
            max="15000"
            step="500"
            value={localConfig.maxTokensPerContext || defaultSearchConfig.maxTokensPerContext}
            onChange={(e) =>
              handleChange("maxTokensPerContext", parseInt(e.target.value, 10))
            }
            className="w-24 rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
          />
        </div>
        <div className="text-xs text-slate-600 bg-white rounded p-2 border border-slate-100">
          Current: ~{localConfig.maxTokensPerContext || defaultSearchConfig.maxTokensPerContext} tokens
          ({Math.round(((localConfig.maxTokensPerContext || defaultSearchConfig.maxTokensPerContext) * 4) / 1000)} KB approx)
        </div>
        <div className="text-xs text-amber-700 bg-amber-50 rounded p-2 border border-amber-200">
          💡 Higher token limits allow AI to search through complete parts lists and technical documentation for accurate part extraction
        </div>
      </div>

      {/* Relevance Threshold */}
      <div className="rounded-lg bg-slate-50 p-4 space-y-3 border border-slate-200">
        <label className="block text-sm font-medium text-slate-900">
          Relevance Threshold
        </label>
        <p className="text-xs text-slate-600">
          Only include files matching {Math.round((localConfig.minRelevanceScore || defaultSearchConfig.minRelevanceScore) * 100)}% or better
        </p>
        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={
            localConfig.minRelevanceScore ||
            defaultSearchConfig.minRelevanceScore
          }
          onChange={(e) =>
            handleChange("minRelevanceScore", parseFloat(e.target.value))
          }
          className="w-full"
        />
        <div className="flex gap-4 text-xs text-slate-600">
          <span>Lenient (more files)</span>
          <span>↔</span>
          <span>Strict (only relevant)</span>
        </div>
        <div className="text-xs text-amber-700 bg-amber-50 rounded p-2 border border-amber-200">
          💡 Stricter matching = only highly relevant parts databases included = fewer distractions for AI = better extraction
        </div>
      </div>

      {/* Files Per Search */}
      <div className="rounded-lg bg-slate-50 p-4 space-y-4 border border-slate-200">
        <div className="flex items-start justify-between">
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-1">
              Max Files Per Search
            </label>
            <p className="text-xs text-slate-600">
              Limit number of context modules included per analysis
            </p>
          </div>
          <input
            type="number"
            min="1"
            max="20"
            value={
              localConfig.maxFilesPerSearch ||
              defaultSearchConfig.maxFilesPerSearch
            }
            onChange={(e) =>
              handleChange("maxFilesPerSearch", parseInt(e.target.value, 10))
            }
            className="w-20 rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
          />
        </div>
      </div>

      {/* Options */}
      <div className="space-y-3">
        <label className="flex items-center gap-3 cursor-pointer rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
          <input
            type="checkbox"
            checked={
              localConfig.summarizeFiles !== false &&
              (localConfig.summarizeFiles ?? defaultSearchConfig.summarizeFiles)
            }
            onChange={(e) =>
              handleChange("summarizeFiles", e.target.checked)
            }
            className="rounded"
          />
          <div>
            <p className="text-sm font-medium text-slate-900">
              Summarize Large Files
            </p>
            <p className="text-xs text-slate-600">
              ⚠️ OFF by default - Enable to save tokens but LOSE part numbers. Not recommended for part extraction.
            </p>
          </div>
        </label>

        <label className="flex items-center gap-3 cursor-pointer rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
          <input
            type="checkbox"
            checked={
              localConfig.enableOnlineFallback !== false &&
              (localConfig.enableOnlineFallback ??
                defaultSearchConfig.enableOnlineFallback)
            }
            onChange={(e) =>
              handleChange("enableOnlineFallback", e.target.checked)
            }
            className="rounded"
          />
          <div>
            <p className="text-sm font-medium text-slate-900">
              Enable Online Fallback
            </p>
            <p className="text-xs text-slate-600">
              Search online if no relevant local modules found
            </p>
          </div>
        </label>
      </div>

      {/* Info */}
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-900">
        <p className="font-medium mb-2">🔍 Part Extraction Strategy</p>
        <ul className="text-xs space-y-2 text-blue-800">
          <li>✓ Full content included - AI searches through complete documentation</li>
          <li>✓ Smart filtering - Only relevant parts databases/diagrams included</li>
          <li>✓ Higher token limits - Complete parts lists available for extraction</li>
          <li>✓ Summarization OFF - AI sees all part numbers and specifications</li>
          <li>✓ Token estimate shown - Know cost before processing</li>
        </ul>
        <p className="text-xs mt-2 italic border-t border-blue-200 pt-2">
          Not using AI to summarize - using it to EXTRACT. Include full context, filter by relevance.
        </p>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {saved && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-700">
          ✓ Search config saved successfully
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex rounded-lg bg-slate-200 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-slate-300 transition-colors"
        >
          Reset to Defaults
        </button>
      </div>
    </div>
  );
}
