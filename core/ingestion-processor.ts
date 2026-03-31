import { parseFile, listFilesInDirectory } from "@/core/file-parser";
import {
  addIngestionRecord,
  hasBeenIngested,
  markIngestionAsProcessed,
  markIngestionAsFailed,
  getIngestionConfig,
  updateFileSourceScanTime,
  updateScanTimes,
} from "@/core/ingestion-store";
import { IngestionRecord } from "@/core/ingestion-types";
import { createManualMissingPartNumbersCase } from "@/modules/missing-part-numbers/test-case-store";
import { createModuleRunState } from "@/core/module-runner";
import {
  addMissingPartNumbersRun,
  completeMissingPartNumbersRun,
  failMissingPartNumbersRun,
} from "@/modules/missing-part-numbers/run-store";
import { runMissingPartNumbersAi } from "@/modules/missing-part-numbers/run-ai";
import { MissingPartNumbersFormInput } from "@/core/intake-form";

export interface ScanResult {
  startTime: string;
  endTime: string;
  filesScanned: number;
  rowsFound: number;
  rowsIngested: number;
  rowsSkipped: number;
  rowsProcessed: number;
  rowsFailed: number;
  errors: string[];
}

/**
 * Scan a single file and ingest new rows
 */
export async function scanAndIngestFile(filePath: string, autoProcess = true): Promise<{
  rowsIngested: number;
  rowsSkipped: number;
  errors: string[];
}> {
  const errors: string[] = [];
  let rowsIngested = 0;
  let rowsSkipped = 0;

  try {
    console.log(`[INGEST] Parsing file: ${filePath}`);
    const parsed = parseFile(filePath);
    console.log(`[INGEST] File parsed successfully. Rows: ${parsed.rows.length}, Headers: ${parsed.header.join(", ")}`);
    console.log(`[INGEST] File hash: ${parsed.fileHash.substring(0, 12)}`);

    for (const row of parsed.rows) {
      try {
        // Debug: Show all available fields
        console.log(`[INGEST] Row ${row.rowIndex} data keys:`, Object.keys(row.data));
        
        // Extract equipment number (try common column names)
        const equipmentNumber =
          row.data["equipment number"] ||
          row.data["equipment_number"] ||
          row.data["equipmentno"] ||
          row.data["eq"] ||
          row.data["machine"] || // Fallback to machine name for uniqueness
          `row-${row.rowIndex}`;

        const jobNum = row.jobNumber || `row-${row.rowIndex}`;
        
        // Debug: Show what was extracted
        console.log(`[INGEST] Row ${row.rowIndex}: Job=${jobNum}, Equipment=${equipmentNumber}`);
        
        // Warn if job number is empty or default
        if (!row.jobNumber) {
          console.warn(`[INGEST] Row ${row.rowIndex} has no job number! Parsed jobNumber undefined, using default.`);
        }
        if (!row.data["equipment number"]) {
          console.warn(`[INGEST] Row ${row.rowIndex} has no "equipment number" field. Using fallback.`);
        }

        // Check if already ingested
        if (hasBeenIngested(jobNum, equipmentNumber, parsed.fileHash)) {
          console.log(`[INGEST] Row ${row.rowIndex} already ingested (skipping)`);
          rowsSkipped++;
          continue;
        }

        // Normalize row data to expected format
        const normalizedData = {
          jobNumber: jobNum,
          makeModel: row.data["make/model"] || row.data["makemodel"] || "",
          equipmentNumber: equipmentNumber,
          equipmentNotes: row.data["equipment notes"] || row.data["equipment_notes"] || "",
          generalNotes: row.data["general notes"] || row.data["general_notes"] || "",
        };

        // Add ingestion record
        const record = addIngestionRecord(
          jobNum,
          equipmentNumber,
          parsed.fileName,
          row.rowIndex,
          parsed.fileHash,
          normalizedData as any
        );

        console.log(`[INGEST] Row ${row.rowIndex} added to ingestion queue (ID: ${record.id})`);
        rowsIngested++;

        // Auto-process if enabled
        if (autoProcess) {
          try {
            console.log(`[INGEST] Auto-processing row ${row.rowIndex}`);
            await processIngestionRecord(record);
          } catch (err) {
            const errMsg = err instanceof Error ? err.message : "Processing failed";
            console.error(`[INGEST] Auto-process failed for row ${row.rowIndex}:`, errMsg);
            markIngestionAsFailed(record.id, errMsg);
          }
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : "Unknown error";
        console.error(`[INGEST] Row ${row.rowIndex} error:`, errMsg);
        errors.push(
          `Row ${row.rowIndex}: ${errMsg}`
        );
      }
    }
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Unknown error";
    console.error(`[INGEST] File scan failed:`, errMsg);
    errors.push(
      `File scan failed: ${errMsg}`
    );
  }

  console.log(`[INGEST] Scan complete. Ingested: ${rowsIngested}, Skipped: ${rowsSkipped}, Errors: ${errors.length}`);

  return { rowsIngested, rowsSkipped, errors };
}

/**
 * Process a single ingestion record through the AI workflow
 */
export async function processIngestionRecord(record: IngestionRecord): Promise<void> {
  try {
    console.log(`[PROCESS] Processing record: ${record.id} (Job: ${record.jobNumber}, Equipment: ${record.equipmentNumber})`);
    
    // Map ingestion data to form input (using new template field names)
    const formInput: MissingPartNumbersFormInput = {
      jobNumber: record.jobNumber,
      makeModel: record.data.makeModel || "Unknown",
      equipmentNumber: record.data.equipmentNumber || "",
      equipmentNotes: record.data.equipmentNotes || "",
      generalNotes: record.data.generalNotes || "",
      // No context for file-ingested cases by default (user can add via manual entry)
    };

    console.log(`[PROCESS] Form input: `, formInput);

    // Create case
    const caseData = createManualMissingPartNumbersCase(formInput);
    console.log(`[PROCESS] Case created: ${caseData.caseId}`);

    // Create run
    const run = createModuleRunState("missing-part-numbers", caseData.caseId);
    addMissingPartNumbersRun(run);
    console.log(`[PROCESS] Run created: ${run.runId}`);

    // Process with AI
    console.log(`[PROCESS] Running AI processing...`);
    const result = await runMissingPartNumbersAi(caseData);
    console.log(`[PROCESS] AI processing complete. Result: `, result);

    // Mark as complete
    completeMissingPartNumbersRun(run.runId, result);
    markIngestionAsProcessed(record.id, caseData.caseId);
    console.log(`[PROCESS] Record marked as processed`);
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Unknown error";
    console.error(`[PROCESS] Processing failed:`, errMsg, err);
    throw new Error(
      `Failed to process ingestion: ${errMsg}`
    );
  }
}

/**
 * Scan all configured file sources
 */
export async function scanAllFileSources(): Promise<ScanResult> {
  const startTime = new Date().toISOString();
  const result: ScanResult = {
    startTime,
    endTime: "",
    filesScanned: 0,
    rowsFound: 0,
    rowsIngested: 0,
    rowsSkipped: 0,
    rowsProcessed: 0,
    rowsFailed: 0,
    errors: [],
  };

  const config = getIngestionConfig();
  console.log(`[SCAN] ========================================`);
  console.log(`[SCAN] Starting scan. File sources configured: ${config.fileSources.length}`);
  console.log(`[SCAN] Auto-process enabled: ${config.autoProcess}`);
  if (config.fileSources.length === 0) {
    console.warn(`[SCAN] No file sources configured!`);
  } else {
    config.fileSources.forEach((source, idx) => {
      console.log(`[SCAN]   Source ${idx + 1}: "${source.name}" -> ${source.path} (dirMonitored: ${source.dirMonitored})`);
    });
  }
  console.log(`[SCAN] ========================================`);

  for (const source of config.fileSources) {
    try {
      console.log(`[SCAN] Processing source: ${source.name} (${source.path})`);
      
      // Clean path: strip surrounding quotes if present
      const cleanPath = source.path.replace(/^["']|["']$/g, "").trim();
      console.log(`[SCAN] Using path: ${cleanPath}`);
      
      let files: string[] = [];

      // List files in directory
      if (source.dirMonitored) {
        const dir = cleanPath;
        files = listFilesInDirectory(dir);
        console.log(`[SCAN] Directory scan found ${files.length} files`);
      } else {
        // Single file
        const fs = require("fs");
        if (fs.existsSync(cleanPath)) {
          files = [require("path").basename(cleanPath)];
          console.log(`[SCAN] Single file exists: ${cleanPath}`);
        } else {
          console.error(`[SCAN] File not found: ${cleanPath}`);
          result.errors.push(`File not found: ${cleanPath}`);
          continue;
        }
      }

      for (const file of files) {
        const filePath = source.dirMonitored
          ? require("path").join(cleanPath, file)
          : cleanPath;

        try {
          console.log(`[SCAN] Scanning file: ${filePath}`);
          const parseResult = parseFile(filePath);
          result.filesScanned++;
          result.rowsFound += parseResult.rows.length;
          console.log(`[SCAN] File has ${parseResult.rows.length} rows`);

          const ingestResult = await scanAndIngestFile(filePath, config.autoProcess);
          result.rowsIngested += ingestResult.rowsIngested;
          result.rowsSkipped += ingestResult.rowsSkipped;
          result.errors.push(...ingestResult.errors);

          // Update source scan time
          const now = new Date().toISOString();
          const nextScan = new Date(Date.now() + config.scanIntervalHours * 60 * 60 * 1000).toISOString();
          updateFileSourceScanTime(source.id, now, nextScan);
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : "Unknown error";
          console.error(`[SCAN] File error (${file}):`, errMsg);
          result.errors.push(
            `File scan error (${file}): ${errMsg}`
          );
        }
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Unknown error";
      console.error(`[SCAN] Source error (${source.name}):`, errMsg);
      result.errors.push(
        `Source error (${source.name}): ${errMsg}`
      );
    }
  }

  result.endTime = new Date().toISOString();

  // Update global scan times
  const nextScan = new Date(Date.now() + config.scanIntervalHours * 60 * 60 * 1000).toISOString();
  updateScanTimes(startTime, nextScan);

  // Log summary
  console.log(`[SCAN] ========================================`);
  console.log(`[SCAN] SCAN COMPLETE SUMMARY:`);
  console.log(`[SCAN]   Files scanned: ${result.filesScanned}`);
  console.log(`[SCAN]   Total rows found: ${result.rowsFound}`);
  console.log(`[SCAN]   Rows ingested: ${result.rowsIngested}`);
  console.log(`[SCAN]   Rows skipped (duplicates): ${result.rowsSkipped}`);
  console.log(`[SCAN]   Errors: ${result.errors.length}`);
  if (result.errors.length > 0) {
    result.errors.forEach((err) => console.log(`[SCAN]     - ${err}`));
  }
  console.log(`[SCAN] ========================================`);

  return result;
}

/**
 * Process all pending ingestion records
 */
export async function processPendingRecords(): Promise<{
  processed: number;
  failed: number;
  errors: string[];
}> {
  // This would be called by scheduled task
  // For now, we'll leave it as a utility
  return { processed: 0, failed: 0, errors: [] };
}
