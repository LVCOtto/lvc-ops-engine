"use client";

import { useState } from "react";
import ModuleShell from "@/components/module-shell";
import MissingPartNumbersForm from "@/components/missing-part-numbers-form";
import IngestionConfigPanel from "@/components/ingestion-config-panel";
import IngestionStatusPanel from "@/components/ingestion-status-panel";

export default function MissingPartNumbersInputStagePage() {
  const [submitted, setSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState<"manual" | "file-config" | "file-status">("manual");
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <ModuleShell
      eyebrow="Module Stage"
      title="Missing Part Numbers · Input"
      description="This stage is responsible for receiving, shaping, validating, and accepting incoming Protean data before passing it to the processing engine."
      backHref="/modules/missing-part-numbers"
      backLabel="Back to module"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Input responsibilities</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
          <li>Receive raw intake from automated file scanning or manual form entry</li>
          <li>Normalise to a canonical case format with stable case ID</li>
          <li>Validate key fields and machine identification</li>
          <li>Apply intake decision logic to accept, skip, or flag for review</li>
        </ul>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-slate-200 mt-6">
        <button
          onClick={() => setActiveTab("manual")}
          className={`px-4 py-3 font-medium border-b-2 transition-colors ${
            activeTab === "manual"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Manual Case Entry
        </button>
        <button
          onClick={() => setActiveTab("file-config")}
          className={`px-4 py-3 font-medium border-b-2 transition-colors ${
            activeTab === "file-config"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          File Ingestion Config
        </button>
        <button
          onClick={() => setActiveTab("file-status")}
          className={`px-4 py-3 font-medium border-b-2 transition-colors ${
            activeTab === "file-status"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          File Ingestion Status
        </button>
      </div>

      {/* Content Panels */}
      <div className="mt-6">
        {/* Tab 1: Manual Entry */}
        {activeTab === "manual" && (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="text-2xl font-semibold mb-4">Submit New Case</h3>
              <p className="text-slate-600 mb-6">Fill in the details below to submit a new case for missing part number analysis.</p>
              <MissingPartNumbersForm 
                onSubmit={() => setSubmitted(true)}
              />
            </div>

            {submitted && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-6 shadow-sm mt-6">
                <h3 className="text-lg font-semibold text-green-900">Case Submitted</h3>
                <p className="mt-2 text-green-800">Your case has been queued for processing. Check the <a href="/modules/missing-part-numbers/runs" className="underline font-semibold">run history</a> to track progress.</p>
              </div>
            )}
          </>
        )}

        {/* Tab 2: File Configuration */}
        {activeTab === "file-config" && (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
              <h3 className="text-lg font-semibold mb-3">File-Based Ingestion Setup</h3>
              <p className="text-slate-600 mb-4">
                Configure automated scanning of CSV and Excel files. The system will:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-slate-700 mb-4">
                <li>Scan your configured files at scheduled intervals (up to 2x per day)</li>
                <li>Track ingested rows by job number to prevent duplicates</li>
                <li>Automatically process ingested jobs through the AI system</li>
                <li>Generate part number recommendations for each job</li>
              </ul>
              <button
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = "/api/modules/missing-part-numbers/download-template";
                  link.download = "jobs-template.csv";
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download CSV Template
              </button>
            </div>

            <IngestionConfigPanel
              onConfigUpdated={() => setRefreshKey((k) => k + 1)}
            />

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mt-6">
              <h3 className="text-lg font-semibold mb-4">File Format Requirements</h3>

              <p className="text-sm text-slate-600 mb-4">
                Your CSV or Excel file should contain one row per equipment with the following columns:
              </p>

              <div className="bg-slate-50 p-4 rounded-lg font-mono text-xs space-y-2 mb-4">
                <p><strong>Required:</strong></p>
                <p>• Job Number</p>
                <p>• Make/Model</p>
                <p>• Equipment Number (used for deduplication)</p>
                <p>• Equipment Notes</p>
                <p>• General Notes</p>
              </div>

              <p className="text-sm text-blue-700 bg-blue-50 rounded p-3 border border-blue-200 mb-4">
                💡 <strong>Multiple Equipment Per Job:</strong> You can have multiple rows with the same Job Number. Each equipment is tracked independently using its Equipment Number to prevent duplicates. A job with 3 equipment = 3 separate cases.
              </p>

              <p className="text-xs text-slate-600">
                The system will automatically map common column variations to the correct fields. Use the <strong>Download CSV Template</strong> button above to get a pre-formatted spreadsheet to fill in with your data.
              </p>
            </div>
          </>
        )}

        {/* Tab 3: File Status */}
        {activeTab === "file-status" && (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
              <h3 className="text-lg font-semibold mb-3">Ingestion Status & History</h3>
              <p className="text-slate-600 mb-4">
                Monitor your ingested records, view statistics, and trigger manual scans:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-slate-700 mb-4">
                <li>Real-time ingestion statistics (files processed, rows ingested)</li>
                <li>Complete history of ingested records</li>
                <li>Status tracking (Pending, Processed, Failed)</li>
                <li>Links to created cases from each ingestion</li>
                <li>Manual scan trigger to force immediate processing</li>
              </ul>
            </div>

            <IngestionStatusPanel key={refreshKey} />
          </>
        )}
      </div>
    </ModuleShell>
  );
}