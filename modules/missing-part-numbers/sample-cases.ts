import { MissingPartNumberCase } from "@/core/types";

export const missingPartNumberSampleCases: MissingPartNumberCase[] = [
  {
    id: "MPN-001",
    quoteRef: "Q-163436",
    machine: "LINDHAUS / LW44 Flexy Hybrid",
    issue: "Top board and transport wheel-related parts unclear",
    notes: "Engineer notes mention top board, squeegee castors, dirty tank filter, back transport wheels, brushes, and lifting deck complete wheel with support.",
    status: "Queued",
    confidenceHint: "Medium",
  },
  {
    id: "MPN-002",
    quoteRef: "Q-160708",
    machine: "LINDHAUS / LW44 Flexy Hybrid",
    issue: "Dirty tank filter and castor wheels need confirmation",
    notes: "Three castor wheels for squeegee bar and dirty tank filter referenced. Diagram incomplete or unavailable.",
    status: "Awaiting Review",
    confidenceHint: "Low",
  },
  {
    id: "MPN-003",
    quoteRef: "Q-122205",
    machine: "Tennant / T12-C1 Battery Rider SD",
    issue: "Rear cover panel not shown on diagram",
    notes: "Plastic rear cover behind operator seat required. Existing notes say not shown on diagram.",
    status: "New",
    confidenceHint: "Low",
  },
];
