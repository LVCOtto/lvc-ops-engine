import { NextResponse } from "next/server";
import { moduleRegistry } from "@/lib/module-registry";

export async function GET() {
  return NextResponse.json({
    ok: true,
    count: moduleRegistry.length,
    modules: moduleRegistry,
  });
}
