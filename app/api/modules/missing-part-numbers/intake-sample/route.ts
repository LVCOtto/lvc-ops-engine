import { NextResponse } from "next/server";
import { proteanMissingPartNumbersSampleInput } from "@/modules/missing-part-numbers/protean-sample-input";
import { normaliseProteanMissingPartNumbersInput } from "@/modules/missing-part-numbers/normalise-protean-input";
import { decideMissingPartNumbersCase } from "@/modules/missing-part-numbers/decision";

export async function GET() {
  const canonical = normaliseProteanMissingPartNumbersInput(proteanMissingPartNumbersSampleInput);
  const decision = decideMissingPartNumbersCase(canonical);

  return NextResponse.json({
    ok: true,
    raw: proteanMissingPartNumbersSampleInput,
    canonical,
    decision,
  });
}