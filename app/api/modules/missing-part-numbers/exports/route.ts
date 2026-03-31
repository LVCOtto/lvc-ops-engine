import { NextResponse } from "next/server";
import { getMissingPartNumbersExports } from "@/modules/missing-part-numbers/export-store";

export async function GET() {
  const exports = getMissingPartNumbersExports();
  return NextResponse.json({
    ok: true,
    moduleId: "missing-part-numbers",
    count: exports.length,
    exports,
  });
}