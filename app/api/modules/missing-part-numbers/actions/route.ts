import { NextResponse } from "next/server";
import { missingPartNumbersActions } from "@/modules/missing-part-numbers/actions";

export async function GET() {
  return NextResponse.json({
    ok: true,
    moduleId: "missing-part-numbers",
    count: missingPartNumbersActions.length,
    actions: missingPartNumbersActions,
  });
}