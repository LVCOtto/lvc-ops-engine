import { NextResponse } from "next/server";
import { getIngestionConfig, getIngestionRecords } from "@/core/ingestion-store";
import { parseFile, listFilesInDirectory } from "@/core/file-parser";
import * as fs from "fs";
import * as path from "path";

export async function GET() {
  const report: any = {
    timestamp: new Date().toISOString(),
    config: getIngestionConfig(),
    records: getIngestionRecords(),
    fileSources: [],
    errors: [],
  };

  const config = getIngestionConfig();

  // Check each configured file source
  for (const source of config.fileSources) {
    const sourceReport: any = {
      id: source.id,
      name: source.name,
      path: source.path,
      format: source.format,
      dirMonitored: source.dirMonitored,
      exists: false,
      canParse: false,
      parseError: null,
      header: [],
      rowCount: 0,
      sample: null,
    };

    try {
      // Clean path: strip surrounding quotes if present
      const cleanPath = source.path.replace(/^["']|["']$/g, "").trim();
      console.log(`Checking file source: ${cleanPath}`);
      
      // Check file existence
      if (fs.existsSync(cleanPath)) {
        sourceReport.exists = true;
        console.log(`✓ File exists: ${cleanPath}`);

        try {
          // Try to parse the file
          const parsed = parseFile(cleanPath);
          sourceReport.canParse = true;
          sourceReport.header = parsed.header;
          sourceReport.rowCount = parsed.rows.length;
          
          if (parsed.rows.length > 0) {
            sourceReport.sample = {
              rowIndex: parsed.rows[0].rowIndex,
              data: parsed.rows[0].data,
              jobNumber: parsed.rows[0].jobNumber,
            };
          }
          
          console.log(`✓ File parsed successfully. Rows: ${parsed.rows.length}`);
        } catch (parseErr) {
          sourceReport.canParse = false;
          sourceReport.parseError =
            parseErr instanceof Error ? parseErr.message : "Unknown error";
          console.error(`✗ Parse error: ${sourceReport.parseError}`);
          report.errors.push(`Parse error in ${source.name}: ${sourceReport.parseError}`);
        }
      } else {
        console.error(`✗ File not found: ${source.path}`);
        report.errors.push(
          `File source "${source.name}" not found at: ${source.path}`
        );
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "Unknown error";
      sourceReport.error = errMsg;
      console.error(`✗ Error checking source: ${errMsg}`);
      report.errors.push(`Error checking source "${source.name}": ${errMsg}`);
    }

    report.fileSources.push(sourceReport);
  }

  // Summary statistics
  const records = getIngestionRecords();
  report.statistics = {
    total: records.length,
    pending: records.filter((r) => r.status === "pending").length,
    processed: records.filter((r) => r.status === "processed").length,
    failed: records.filter((r) => r.status === "failed").length,
  };

  return NextResponse.json(report);
}
