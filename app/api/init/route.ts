import { NextResponse } from "next/server";
import { initializeModules, isInitialized } from "@/lib/module-init";

/**
 * GET /api/init
 * 
 * Initialize application modules and action handlers
 * This endpoint should be called once when the app starts
 */
export async function GET() {
  try {
    if (isInitialized()) {
      return NextResponse.json(
        {
          ok: true,
          message: "Modules already initialized",
          initialized: true,
        },
        { status: 200 }
      );
    }

    initializeModules();

    return NextResponse.json(
      {
        ok: true,
        message: "Modules initialized successfully",
        initialized: true,
      },
      { status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[INIT-API] Initialization error:", error);

    return NextResponse.json(
      {
        ok: false,
        error: errorMessage,
        initialized: false,
      },
      { status: 500 }
    );
  }
}
