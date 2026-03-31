import { NextResponse } from "next/server";
import { emailSystemTests } from "@/lib/email-system-tests";

/**
 * GET /api/email/test
 * 
 * Run comprehensive email system tests
 * Useful for verifying email configuration and connectivity
 */
export async function GET() {
  try {
    const testResults = await emailSystemTests.runAllTests();

    return NextResponse.json(
      {
        ok: true,
        message: "Email system test completed",
        ...testResults,
      },
      { status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[EMAIL-TEST-API] Error running tests:", error);

    return NextResponse.json(
      {
        ok: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
