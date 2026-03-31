import { MissingPartNumbersFormInput } from "@/core/intake-form";

export type ValidationResult = {
  valid: boolean;
  errors: string[];
};

export function validateMissingPartNumbersFormInput(
  input: MissingPartNumbersFormInput
): ValidationResult {
  const errors: string[] = [];

  // Support new template fields
  const jobNumber = input.jobNumber || input.quoteRef || "";
  const makeModel = input.makeModel || input.machine || "";
  const equipmentNotes = input.equipmentNotes || input.engineerNotes || "";
  const generalNotes = input.generalNotes || input.rawText || "";

  if (!jobNumber.trim()) {
    errors.push("Job Number is required.");
  }

  if (!makeModel.trim()) {
    errors.push("Make/Model is required.");
  }

  if (!equipmentNotes.trim()) {
    errors.push("Equipment Notes are required.");
  }

  if (!generalNotes.trim()) {
    errors.push("General Notes are required.");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
