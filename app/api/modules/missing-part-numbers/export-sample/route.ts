import { NextResponse } from "next/server";
import { proteanMissingPartNumbersSampleInput } from "@/modules/missing-part-numbers/protean-sample-input";
import { normaliseProteanMissingPartNumbersInput } from "@/modules/missing-part-numbers/normalise-protean-input";
import { mockMissingPartNumbersResult } from "@/modules/missing-part-numbers/mock-result";
import { decideMissingPartNumbersExportTarget } from "@/modules/missing-part-numbers/export-decision";
import { buildMissingPartNumbersExportRecord } from "@/modules/missing-part-numbers/build-export-record";
import { addMissingPartNumbersExport, markMissingPartNumbersExported } from "@/modules/missing-part-numbers/export-store";

export async function POST() {
  const canonical = normaliseProteanMissingPartNumbersInput(proteanMissingPartNumbersSampleInput);
  const exportTarget = decideMissingPartNumbersExportTarget(canonical, mockMissingPartNumbersResult);
  const exportRecord = buildMissingPartNumbersExportRecord(canonical, mockMissingPartNumbersResult, exportTarget);
  addMissingPartNumbersExport(exportRecord);
  markMissingPartNumbersExported(exportRecord.exportId);

  return NextResponse.json({
    ok: true,
    exportRecord,
  });
}