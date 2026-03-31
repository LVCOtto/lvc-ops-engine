"use client";

import { useState } from "react";
import { MissingPartNumbersFormInput, emptyMissingPartNumbersFormInput } from "@/core/intake-form";

interface MissingPartNumbersFormProps {
  onSubmit?: (data: MissingPartNumbersFormInput) => void;
  loading?: boolean;
  error?: string;
}

export default function MissingPartNumbersForm({
  onSubmit,
  loading = false,
  error,
}: MissingPartNumbersFormProps) {
  const [formData, setFormData] = useState<MissingPartNumbersFormInput>(
    emptyMissingPartNumbersFormInput
  );
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setLocalError(null);
    setSuccess(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSuccess(false);

    // Validate required fields
    if (!formData.jobNumber || !formData.makeModel || !formData.equipmentNotes) {
      setLocalError("Job Number, Make/Model, and Equipment Notes are required");
      return;
    }

    try {
      const response = await fetch("/api/modules/missing-part-numbers/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        const errorMsg = data.errors?.join(", ") || data.error || data.message || "Failed to submit form";
        setLocalError(errorMsg);
        return;
      }

      setSuccess(true);
      setFormData(emptyMissingPartNumbersFormInput);
      onSubmit?.(formData);

      // Auto-trigger processing
      try {
        const processResp = await fetch("/api/modules/missing-part-numbers/process", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ caseId: data.case?.caseId }),
        });
        
        if (!processResp.ok) {
          console.warn("Processing failed:", await processResp.json());
        }
      } catch (procErr) {
        console.warn("Processing error:", procErr);
      }
    } catch (err) {
      setLocalError("Network error submitting form");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {(error || localError) && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
          {error || localError}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-green-700">
          ✓ Case submitted successfully! View it in the <a href="/modules/missing-part-numbers/cases" className="font-semibold underline">Cases</a> view. It's also being processed in the background—check <a href="/modules/missing-part-numbers/runs" className="font-semibold underline">Runs</a> for results.
        </div>
      )}

      {/* Identification Fields */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <h4 className="font-semibold text-slate-900 mb-4">Identification</h4>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-900">Job Number *</label>
            <input
              type="text"
              name="jobNumber"
              value={formData.jobNumber}
              onChange={handleChange}
              placeholder="e.g., JOB-001"
              className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900">Make / Model *</label>
            <input
              type="text"
              name="makeModel"
              value={formData.makeModel}
              onChange={handleChange}
              placeholder="e.g., LINDHAUS LW44 Flexy Hybrid"
              className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-slate-900">Equipment Number</label>
            <input
              type="text"
              name="equipmentNumber"
              value={formData.equipmentNumber}
              onChange={handleChange}
              placeholder="e.g., EQ-001 (Serial Number, Unit ID, etc.)"
              className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Notes and Details */}
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <h4 className="font-semibold text-slate-900 mb-4">Details</h4>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-900">Equipment Notes *</label>
            <textarea
              name="equipmentNotes"
              value={formData.equipmentNotes}
              onChange={handleChange}
              placeholder="e.g., 'Top board assembly worn', 'Suction motor weak', 'Squeegee blade damaged'..."
              rows={3}
              className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-900">General Notes</label>
            <textarea
              name="generalNotes"
              value={formData.generalNotes}
              onChange={handleChange}
              placeholder="e.g., 'Machine cleaned and tested', 'Scheduled for repair', 'Replacement ordered', or full context..."
              rows={4}
              className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 placeholder-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Processing..." : "Submit Case"}
        </button>
        <button
          type="button"
          onClick={() => setFormData(emptyMissingPartNumbersFormInput)}
          className="inline-flex rounded-lg border border-slate-300 px-6 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
        >
          Clear
        </button>
      </div>

      <p className="text-xs text-slate-500">* Required fields</p>
    </form>
  );
}
