import { NextResponse } from "next/server";
import { 
  getIngestionConfig, 
  addFileSource, 
  removeFileSource,
  updateIngestionConfig,
  getFileSource
} from "@/core/ingestion-store";
import { FileSource } from "@/core/ingestion-types";

export async function GET() {
  const config = getIngestionConfig();
  return NextResponse.json({ ok: true, config });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, data } = body;

    if (action === "add-source") {
      const source = data as FileSource;
      
      // Validate source
      if (!source.id || !source.name || !source.path) {
        return NextResponse.json(
          { ok: false, message: "Missing required fields: id, name, path" },
          { status: 400 }
        );
      }

      addFileSource(source);
      return NextResponse.json({ 
        ok: true, 
        message: "File source added",
        source,
        config: getIngestionConfig()
      });
    }

    if (action === "remove-source") {
      const { sourceId } = data;
      removeFileSource(sourceId);
      return NextResponse.json({ 
        ok: true, 
        message: "File source removed",
        config: getIngestionConfig()
      });
    }

    if (action === "update-settings") {
      const { scanIntervalHours, autoProcess } = data;
      updateIngestionConfig({
        scanIntervalHours: scanIntervalHours ?? undefined,
        autoProcess: autoProcess ?? undefined,
      });
      return NextResponse.json({ 
        ok: true, 
        message: "Settings updated",
        config: getIngestionConfig()
      });
    }

    return NextResponse.json(
      { ok: false, message: "Unknown action" },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : "Error processing request" },
      { status: 500 }
    );
  }
}
