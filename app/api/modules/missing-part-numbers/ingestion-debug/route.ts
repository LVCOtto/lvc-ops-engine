import { NextResponse } from "next/server";
import { parseFile } from "@/core/file-parser";
import { getIngestionConfig } from "@/core/ingestion-store";

export async function GET() {
  try {
    const config = getIngestionConfig();
    const debug: any = {
      config: {
        scanIntervalHours: config.scanIntervalHours,
        autoProcess: config.autoProcess,
        fileSources: config.fileSources.map((s) => ({
          id: s.id,
          name: s.name,
          path: s.path,
          format: s.format,
          dirMonitored: s.dirMonitored,
        })),
      },
      fileParsingTest: [],
    };

    // Try to parse each configured file
    for (const source of config.fileSources) {
      try {
        const result = parseFile(source.path);
        debug.fileParsingTest.push({
          source: source.name,
          path: source.path,
          success: true,
          format: result.format,
          headerCount: result.header.length,
          headers: result.header,
          rowCount: result.rows.length,
          firstRow: result.rows[0] ? result.rows[0].data : null,
          fileHash: result.fileHash,
        });
      } catch (err) {
        debug.fileParsingTest.push({
          source: source.name,
          path: source.path,
          success: false,
          error: err instanceof Error ? err.message : "Unknown error",
        });
      }
    }

    return NextResponse.json(debug);
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
