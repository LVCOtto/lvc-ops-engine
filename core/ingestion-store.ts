import { IngestionRecord, IngestionConfig, FileSource, IngestionStats } from "@/core/ingestion-types";
import crypto from "crypto";

// In-memory storage for ingestion records
let ingestionRecords: IngestionRecord[] = [];
let ingestionConfig: IngestionConfig = {
  fileSources: [],
  scanIntervalHours: 12, // 2x per day default
  autoProcess: true,
};

let lastScanTime: string | undefined = undefined;
let nextScanTime: string | undefined = undefined;

/**
 * Generate a unique ID for an ingestion record
 * based on job number, equipment number, and file hash
 */
export function generateIngestionId(jobNumber: string, equipmentNumber: string, fileHash: string): string {
  const combined = `${jobNumber}-${equipmentNumber}-${fileHash}`;
  return crypto.createHash("sha256").update(combined).digest("hex").substring(0, 12);
}

/**
 * Check if a job + equipment has already been ingested from a file
 */
export function hasBeenIngested(jobNumber: string, equipmentNumber: string, fileHash: string): boolean {
  return ingestionRecords.some(
    (record) =>
      record.jobNumber === jobNumber &&
      record.equipmentNumber === equipmentNumber &&
      record.fileHash === fileHash &&
      (record.status === "processed" || record.status === "pending")
  );
}

/**
 * Add a new ingestion record
 */
export function addIngestionRecord(
  jobNumber: string,
  equipmentNumber: string,
  fileName: string,
  rowIndex: number,
  fileHash: string,
  data: IngestionRecord["data"]
): IngestionRecord {
  const record: IngestionRecord = {
    id: generateIngestionId(jobNumber, equipmentNumber, fileHash),
    jobNumber,
    equipmentNumber,
    fileName,
    rowIndex,
    fileHash,
    data,
    ingestedAt: new Date().toISOString(),
    status: "pending",
  };

  ingestionRecords.unshift(record);
  return record;
}

/**
 * Get all ingestion records
 */
export function getIngestionRecords(): IngestionRecord[] {
  return ingestionRecords;
}

/**
 * Get pending records (not yet processed)
 */
export function getPendingRecords(): IngestionRecord[] {
  return ingestionRecords.filter((r) => r.status === "pending");
}

/**
 * Mark a record as processed with a case ID
 */
export function markIngestionAsProcessed(recordId: string, caseId: string): void {
  const record = ingestionRecords.find((r) => r.id === recordId);
  if (record) {
    record.status = "processed";
    record.caseId = caseId;
  }
}

/**
 * Mark a record as failed with error message
 */
export function markIngestionAsFailed(recordId: string, error: string): void {
  const record = ingestionRecords.find((r) => r.id === recordId);
  if (record) {
    record.status = "failed";
    record.error = error;
  }
}

/**
 * Get configuration
 */
export function getIngestionConfig(): IngestionConfig {
  return ingestionConfig;
}

/**
 * Update configuration
 */
export function updateIngestionConfig(config: Partial<IngestionConfig>): void {
  ingestionConfig = { ...ingestionConfig, ...config };
}

/**
 * Add a file source
 */
export function addFileSource(source: FileSource): void {
  if (!ingestionConfig.fileSources.find((f) => f.id === source.id)) {
    ingestionConfig.fileSources.push(source);
  }
}

/**
 * Remove a file source
 */
export function removeFileSource(sourceId: string): void {
  ingestionConfig.fileSources = ingestionConfig.fileSources.filter((f) => f.id !== sourceId);
}

/**
 * Get file source by ID
 */
export function getFileSource(sourceId: string): FileSource | undefined {
  return ingestionConfig.fileSources.find((f) => f.id === sourceId);
}

/**
 * Update file source scan times
 */
export function updateFileSourceScanTime(
  sourceId: string,
  lastScan: string,
  nextScan: string
): void {
  const source = getFileSource(sourceId);
  if (source) {
    source.lastScanTime = lastScan;
    source.nextScanTime = nextScan;
  }
}

/**
 * Get ingestion statistics
 */
export function getIngestionStats(): IngestionStats {
  const processed = ingestionRecords.filter((r) => r.status === "processed");
  const pending = ingestionRecords.filter((r) => r.status === "pending");
  const failed = ingestionRecords.filter((r) => r.status === "failed");

  return {
    totalFiles: ingestionConfig.fileSources.length,
    totalRows: ingestionRecords.length,
    rowsProcessed: processed.length,
    rowsPending: pending.length,
    rowsFailed: failed.length,
    lastScanTime,
    nextScanTime,
  };
}

/**
 * Update scan times (global)
 */
export function updateScanTimes(last: string, next: string): void {
  lastScanTime = last;
  nextScanTime = next;
}

/**
 * Clear all ingestion records (for testing/reset)
 */
export function clearIngestionRecords(): void {
  ingestionRecords = [];
}

/**
 * Clear all configuration (for testing/reset)
 */
export function resetIngestionConfig(): void {
  ingestionConfig = {
    fileSources: [],
    scanIntervalHours: 12,
    autoProcess: true,
  };
  lastScanTime = undefined;
  nextScanTime = undefined;
}
