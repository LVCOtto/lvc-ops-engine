import { MissingPartNumbersCanonicalCase } from "@/core/canonical-case";

export type MissingPartNumbersDecision = {
  action: "accept" | "skip" | "review";
  reason: string;
};

export function decideMissingPartNumbersCase(
  input: MissingPartNumbersCanonicalCase
): MissingPartNumbersDecision {
  if (!input.engineerNotes.trim()) {
    return { action: "skip", reason: "Engineer notes are blank" };
  }

  if (!input.machineText.trim() && (!input.make.trim() || !input.model.trim())) {
    return { action: "review", reason: "Insufficient machine identification" };
  }

  if (input.existingParts.length >= 5) {
    return { action: "review", reason: "Job already contains several parts and may need human assessment" };
  }

  return { action: "accept", reason: "Case suitable for missing part number processing" };
}