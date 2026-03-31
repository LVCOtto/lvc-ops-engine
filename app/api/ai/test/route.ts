import { NextResponse } from "next/server";
import { getOpenAI, hasOpenAIKey } from "@/lib/openai";

export async function POST() {
  if (!hasOpenAIKey()) {
    return NextResponse.json(
      { ok: false, message: "OpenAI key missing" },
      { status: 500 }
    );
  }

  try {
    const response = await getOpenAI().chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "user",
          content:
            "Provide a brief confirmation message that the LVC Ops Engine is ready to proceed.",
        },
      ],
      max_tokens: 50,
    });

    const message = response.choices[0].message.content?.trim() || "";

    return NextResponse.json({
      ok: true,
      message,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, message: "API call failed" },
      { status: 500 }
    );
  }
}
