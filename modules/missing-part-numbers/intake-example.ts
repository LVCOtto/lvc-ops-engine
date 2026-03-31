import { MissingPartNumbersIntake } from "@/core/intake-schema";

export const exampleMissingPartNumbersIntake: MissingPartNumbersIntake = {
  caseId: "CASE-MPN-001",
  moduleId: "missing-part-numbers",
  source: "manual-entry",
  receivedAt: new Date().toISOString(),
  title: "Missing part numbers for quotation review",
  rawText:
    "Engineer notes mention top board, castors, dirty tank filter, transport wheels, and support wheel assembly.",
  status: "New",
  quoteRef: "Q-163436",
  machine: "LINDHAUS / LW44 Flexy Hybrid",
  make: "LINDHAUS",
  model: "LW44 Flexy Hybrid",
  serialNumber: "",
  engineerNotes:
    "Top board, 3 x squeegee castors, dirty tank filter, 2 back transport wheels, brushes, lifting deck complete wheel with support.",
  attachments: [],
};
