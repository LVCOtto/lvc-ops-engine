import { MissingPartNumbersExportRecord } from "@/core/export-record";

const missingPartNumbersExports: MissingPartNumbersExportRecord[] = [];

export function getMissingPartNumbersExports(): MissingPartNumbersExportRecord[] {
  return missingPartNumbersExports;
}

export function addMissingPartNumbersExport(record: MissingPartNumbersExportRecord): void {
  missingPartNumbersExports.unshift(record);
}

export function markMissingPartNumbersExported(exportId: string): void {
  const record = missingPartNumbersExports.find((r) => r.exportId === exportId);
  if (record) {
    record.exportStatus = "Exported";
    record.exportedAt = new Date().toISOString();
  }
}

export function markMissingPartNumbersExportFailed(exportId: string, error: string): void {
  const record = missingPartNumbersExports.find((r) => r.exportId === exportId);
  if (record) {
    record.exportStatus = "Failed";
    record.error = error;
  }
}