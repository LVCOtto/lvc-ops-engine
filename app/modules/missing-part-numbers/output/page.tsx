"use client";

import ModuleShell from "@/components/module-shell";
import MissingPartNumbersResults from "@/components/missing-part-numbers-results";
import Link from "next/link";

export default function MissingPartNumbersOutputStagePage() {
  return (
    <ModuleShell
      eyebrow="Module Stage"
      title="Missing Part Numbers · Results"
      description="View processed results and AI-generated part number recommendations."
      backHref="/modules/missing-part-numbers"
      backLabel="Back to module"
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Results & Recommendations</h3>
        <p className="mt-2 text-slate-600">
          The results below show AI-generated part number suggestions with confidence scores and reasoning.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <MissingPartNumbersResults />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Export Destinations</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">Review Queue</p>
            <p className="mt-2 text-sm text-slate-600">
              High priority path for cases requiring human review due to low confidence or ambiguity
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">Email Draft</p>
            <p className="mt-2 text-sm text-slate-600">
              Ready-to-send email templates with results for quotation team distribution
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="font-semibold text-slate-900">Table Export</p>
            <p className="mt-2 text-sm text-slate-600">
              High-confidence results ready for direct entry into quotation or parts tables
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold">Output Controls</h3>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/modules/missing-part-numbers/runs"
            className="inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 transition-colors"
          >
            View all runs
          </Link>
          <Link
            href="/modules/missing-part-numbers/exports"
            className="inline-flex rounded-lg bg-blue-900 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            View export history
          </Link>
        </div>
      </div>
    </ModuleShell>
  );
}