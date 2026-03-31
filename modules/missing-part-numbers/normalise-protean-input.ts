import { ProteanMissingPartNumbersRawInput } from "@/core/protean-intake";
import { MissingPartNumbersCanonicalCase } from "@/core/canonical-case";
import { buildMissingPartNumbersCaseId } from "./case-id";

export function normaliseProteanMissingPartNumbersInput(
  input: ProteanMissingPartNumbersRawInput
): MissingPartNumbersCanonicalCase {
  const caseId = buildMissingPartNumbersCaseId({
    jobNumber: input.jobNumber,
    equipmentId: input.equipmentId,
    equipmentSequence: input.equipmentSequence,
    importBatchId: input.importBatchId,
  });

  return {
    caseId,
    moduleId: "missing-part-numbers",
    sourceType: input.sourceType,
    importBatchId: input.importBatchId,
    externalMessageId: input.externalMessageId,
    receivedAt: input.receivedAt,
    jobNumber: input.jobNumber.trim(),
    equipmentId: input.equipmentId?.trim(),
    equipmentSequence: input.equipmentSequence?.trim(),
    make: input.make.trim(),
    model: input.model.trim(),
    machineText: input.machineText.trim(),
    engineerNotes: input.engineerNotes.trim(),
    existingParts: input.existingParts.map((part) => ({
      partNumber: part.partNumber.trim(),
      description: part.description?.trim(),
      quantity: part.quantity,
    })),
    customerName: input.customerName?.trim(),
    siteName: input.siteName?.trim(),
    status: "New",
  };
}