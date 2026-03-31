import { NextResponse } from "next/server";
import { hasOpenAIKey } from "@/lib/openai";

export async function GET() {
  const openAiConfigured = hasOpenAIKey();
  return NextResponse.json({
    ok: true,
    moduleId: "missing-part-numbers",
    openAiConfigured,
    readyToProcess: openAiConfigured,
    message: openAiConfigured
      ? "Module can run AI processing"
      : "OpenAI key missing for module processing",
  });
}
