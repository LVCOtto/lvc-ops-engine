import { NextResponse } from "next/server";
import {
  getSearchConfig,
  setSearchConfig,
  resetSearchConfig,
} from "@/core/search-config-store";

export async function GET() {
  try {
    const config = getSearchConfig();
    return NextResponse.json({
      ok: true,
      config,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Failed to load config",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, config } = body;

    if (action === "update") {
      if (!config || typeof config !== "object") {
        return NextResponse.json(
          { ok: false, message: "Invalid config" },
          { status: 400 }
        );
      }

      setSearchConfig(config);

      return NextResponse.json({
        ok: true,
        message: "Search config updated",
        config: getSearchConfig(),
      });
    }

    if (action === "reset") {
      resetSearchConfig();

      return NextResponse.json({
        ok: true,
        message: "Search config reset to defaults",
        config: getSearchConfig(),
      });
    }

    return NextResponse.json(
      { ok: false, message: "Unknown action" },
      { status: 400 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Request failed",
      },
      { status: 500 }
    );
  }
}
