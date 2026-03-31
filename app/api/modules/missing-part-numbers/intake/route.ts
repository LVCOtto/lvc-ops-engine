import { NextResponse } from "next/server";
import { validateMissingPartNumbersFormInput } from "@/modules/missing-part-numbers/validation";
import {
  getManualMissingPartNumbersCases,
  createManualMissingPartNumbersCase,
} from "@/modules/missing-part-numbers/test-case-store";
import { MissingPartNumbersFormInput } from "@/core/intake-form";

export async function GET() {
  const cases = getManualMissingPartNumbersCases();
  return NextResponse.json({
    ok: true,
    count: cases.length,
    cases,
  });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MissingPartNumbersFormInput;

    const validation = validateMissingPartNumbersFormInput(body);
    if (!validation.valid) {
      return NextResponse.json(
        {
          ok: false,
          errors: validation.errors,
        },
        { status: 400 }
      );
    }

    const createdCase = createManualMissingPartNumbersCase(body);

    return NextResponse.json({
      ok: true,
      message: "Manual intake case created",
      case: createdCase,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Intake processing error:", errorMessage, error);
    return NextResponse.json(
      {
        ok: false,
        message: "Failed to process intake",
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
