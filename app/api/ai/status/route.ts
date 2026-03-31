import { NextResponse } from "next/server";
import { hasOpenAIKey } from "@/lib/openai";

export async function GET() {
  const openAiConfigured = hasOpenAIKey();

  return NextResponse.json({
    ok: true,
    openAiConfigured,
    message: openAiConfigured ? "OpenAI key detected" : "OpenAI key missing",
  });
}
