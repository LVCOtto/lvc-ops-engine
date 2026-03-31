import { ModuleDefinition } from "@/core/types";

export const missingPartNumbersModule: ModuleDefinition = {
  id: "missing-part-numbers",
  name: "Missing Part Numbers",
  description:
    "Find likely missing part numbers for quotation cases using job notes, machine details, and reference documents.",
  department: "Service / Quotes",
  status: "Active",
  route: "/modules/missing-part-numbers",
};