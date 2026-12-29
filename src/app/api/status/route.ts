import { connection, NextResponse } from "next/server";

function resolveProvider(): {
  liveAvailable: boolean;
  provider: "gemini" | "openai" | "none";
  model: string | null;
  envHint: string;
} {
  const preferred = (process.env.AI_PROVIDER || "").toLowerCase();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());

  if (preferred === "openai" && hasOpenAI) {
    return {
      liveAvailable: true,
      provider: "openai",
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      envHint: "Live AI analysis ready (OpenAI).",
    };
  }

  if (hasGemini) {
    return {
      liveAvailable: true,
      provider: "gemini",
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      envHint: "Live AI analysis ready (Gemini).",
    };
  }

  if (hasOpenAI) {
    return {
      liveAvailable: true,
      provider: "openai",
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      envHint: "Live AI analysis ready (OpenAI).",
    };
  }

  return {
    liveAvailable: false,
    provider: "none",
    model: null,
    envHint:
      "No AI API key configured. Add GEMINI_API_KEY or OPENAI_API_KEY in .env.local to enable live AI analysis, or use the clearly labelled Demo Mode.",
  };
}

export async function GET() {
  await connection();
  const status = resolveProvider();
  return NextResponse.json(status, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
