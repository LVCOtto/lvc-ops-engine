import { MissingPartNumbersFormInput } from "@/core/intake-form";
import { MissingPartNumbersIntake } from "@/core/intake-schema";

export function buildMissingPartNumbersIntakeFromForm(
  form: MissingPartNumbersFormInput,
  caseId: string
): MissingPartNumbersIntake {
  // Support both new template-based fields and legacy fields
  const jobNumber = form.jobNumber || form.quoteRef || "";
  const makeModel = form.makeModel || `${form.make || ""} ${form.model || ""}`.trim() || form.machine || "";
  const equipmentNumber = form.equipmentNumber || form.serialNumber || "";
  const equipmentNotes = form.equipmentNotes || form.engineerNotes || "";
  const generalNotes = form.generalNotes || form.rawText || "";
  
  return {
    caseId,
    moduleId: "missing-part-numbers",
    source: "manual-entry",
    receivedAt: new Date().toISOString(),
    title: `Missing part numbers for ${makeModel.trim() || "equipment case"}`,
    rawText: generalNotes,
    status: "New",
    
    // New template fields
    jobNumber,
    makeModel,
    equipmentNumber,
    equipmentNotes,
    generalNotes,
    
    // Legacy fields (for backward compatibility)
    quoteRef: jobNumber,
    machine: makeModel,
    make: form.make,
    model: form.model,
    serialNumber: equipmentNumber,
    engineerNotes: equipmentNotes,
    attachments: [],
  };
}
