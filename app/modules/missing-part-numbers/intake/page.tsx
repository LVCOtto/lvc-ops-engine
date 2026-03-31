"use client";

import ModuleShell from "@/components/module-shell";

export default function MissingPartNumbersIntakePage() {
  return (
    <ModuleShell
      eyebrow="Module Stage"
      title="Missing Part Numbers · Intake"
      description="Learn how the intake stage transforms raw data into cases ready for processing."
      backHref="/modules/missing-part-numbers"
      backLabel="Back to module"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">What is the Intake Stage?</h3>
        <p className="mt-3 text-slate-700">
          The Intake stage is where raw data enters the Missing Part Numbers module. It normalises 
          incoming information into the canonical case format, validates key fields, and applies 
          intake decision logic to determine whether a case should be processed.
        </p>
      </div>

      <div className="rounded-2xl border border-blue-200 bg-blue-50 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Two ways to submit cases</h3>
        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-blue-900 mb-1">1. Manual Entry</h4>
            <p className="text-sm text-blue-800 mb-2">
              Submit individual cases one at a time using the form. Best for:
            </p>
            <ul className="ml-4 text-sm text-blue-800 list-disc space-y-1">
              <li>Testing or quality assurance</li>
              <li>One-off cases from phone calls or emails</li>
              <li>Urgent cases that bypass file import</li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-blue-900 mb-1">2. File Ingestion (Automated)</h4>
            <p className="text-sm text-blue-800 mb-2">
              Configure CSV/Excel file scanning with automatic deduplication. Best for:
            </p>
            <ul className="ml-4 text-sm text-blue-800 list-disc space-y-1">
              <li>Batch processing of jobs from spreadsheets</li>
              <li>Scheduled imports (2x per day)</li>
              <li>Preventing duplicate ingestion with job number tracking</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-4">How the Intake Stage Works</h3>

        <div className="space-y-4">
          <div>
            <h4 className="font-medium text-slate-900 mb-2">📥 Receive</h4>
            <p className="text-sm text-slate-600">
              Data comes in either from manual form submission, CSV file scan, or API ingestion.
            </p>
          </div>

          <div>
            <h4 className="font-medium text-slate-900 mb-2">🔄 Normalise</h4>
            <p className="text-sm text-slate-600">
              The intake adapter transforms raw data into canonical case format with stable identifiers.
            </p>
          </div>

          <div>
            <h4 className="font-medium text-slate-900 mb-2">✓ Validate</h4>
            <p className="text-sm text-slate-600">
              Key fields are checked: machine identification, engineer notes, quote reference, etc.
            </p>
          </div>

          <div>
            <h4 className="font-medium text-slate-900 mb-2">🎯 Accept/Skip</h4>
            <p className="text-sm text-slate-600">
              Decision logic accepts valid cases, skips duplicates, or flags problematic entries for review.
            </p>
          </div>

          <div>
            <h4 className="font-medium text-slate-900 mb-2">→ Pass Forward</h4>
            <p className="text-sm text-slate-600">
              Cases proceed to the Context stage where they're enriched with machine data and scheduling.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-amber-900 mb-3">⚠️ Configuration Required</h3>
        <p className="text-sm text-amber-800 mb-4">
          To set up file ingestion, submit manual cases, or manage the intake stage, go to:
        </p>
        <a
          href="/modules/missing-part-numbers/input"
          className="inline-flex rounded-xl bg-amber-900 px-4 py-2 text-sm font-medium text-white hover:bg-amber-800"
        >
          Go to Input Stage Configuration →
        </a>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold mb-4">Data Flow Through Intake</h3>
        <div className="bg-slate-50 p-4 rounded-lg text-sm font-mono space-y-2">
          <p>CSV File / Manual Form / API</p>
          <p>        ↓</p>
          <p>File Parser / Form Validator</p>
          <p>        ↓</p>
          <p>Ingestion Adapter (maps to canonical format)</p>
          <p>        ↓</p>
          <p>Deduplication Check (job number + file hash)</p>
          <p>        ↓</p>
          <p>Case Storage (pending state)</p>
          <p>        ↓</p>
          <p>Context Stage (enrichment)</p>
        </div>
      </div>

      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-green-900 mb-3">✓ Key Features</h3>
        <ul className="space-y-2 text-sm text-green-800">
          <li>✓ Duplicate prevention via job number + file hash combination</li>
          <li>✓ Flexible column name mapping for CSV files</li>
          <li>✓ Support for CSV and Excel formats</li>
          <li>✓ Scheduled scanning (configurable 1-24 hour intervals)</li>
          <li>✓ Auto-processing to AI pipeline</li>
          <li>✓ Manual scan trigger for on-demand processing</li>
          <li>✓ Error tracking and failed record management</li>
          <li>✓ Real-time ingestion statistics</li>
        </ul>
      </div>
    </ModuleShell>
  );
}
