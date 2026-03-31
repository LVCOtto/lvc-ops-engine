import { ProteanMissingPartNumbersRawInput } from "@/core/protean-intake";

export const proteanMissingPartNumbersSampleInput: ProteanMissingPartNumbersRawInput = {
  sourceType: "access-export",
  importBatchId: "BATCH-2026-03-27-001",
  externalMessageId: "",
  receivedAt: new Date().toISOString(),
  jobNumber: "163436",
  equipmentId: "EQ-001",
  equipmentSequence: "1",
  make: "LINDHAUS",
  model: "LW44 Flexy Hybrid",
  machineText: "LINDHAUS / LW44 Flexy Hybrid",
  engineerNotes: "Top board, 3 x squeegee castors, dirty tank filter, 2 back transport wheels, brushes, lifting deck complete wheel with support.",
  existingParts: [
    {
      partNumber: "PN-EXIST-001",
      description: "Brush",
      quantity: 2,
    },
  ],
  customerName: "Example Customer",
  siteName: "Example Site",
};