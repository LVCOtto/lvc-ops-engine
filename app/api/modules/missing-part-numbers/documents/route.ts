import { NextResponse } from "next/server";
import { missingPartNumbersDocumentLibrary } from "@/modules/missing-part-numbers/document-library";

export async function GET() {
  return NextResponse.json({
    ok: true,
    moduleId: "missing-part-numbers",
    count: missingPartNumbersDocumentLibrary.length,
    documents: missingPartNumbersDocumentLibrary,
  });
}