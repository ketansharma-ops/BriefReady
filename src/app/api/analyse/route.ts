import { NextResponse } from "next/server";
import { detectProjectCategory } from "@/lib/categories";
import { runDemoAnalysis } from "@/lib/demo-engine";
import { verifyEvidenceQuote } from "@/lib/evidence";
import { buildSystemPrompt, buildUserPrompt } from "@/lib/prompts";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import {
  AnalyseRequestSchema,
  RawAnalysisResponseSchema,
  type AnalysisResult,
  type Finding,
  type ProjectCategory,
  type VaguenessItem,
} from "@/lib/types";
import { generateId } from "@/lib/utils";

const AI_TIMEOUT_MS = 28000;

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

async function callGemini(
  systemPrompt: string,
  userPrompt: string,
  apiKey: string,
  model: string,
  signal: AbortSignal
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    signal,
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error(
        `Gemini API key was rejected (HTTP ${res.status}). Check GEMINI_API_KEY in .env.local or switch to Demo Mode.`
      );
    }
    let detail = "";
    try {
      const errJson = (await res.json()) as { error?: { message?: string } };
      if (errJson?.error?.message) {
        detail = ` ${errJson.error.message}`;
      }
    } catch {
      // Ignore parse errors
    }
    throw new Error(`Gemini API request failed (HTTP ${res.status}).${detail}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini API returned an empty response.");
  }
  return text;
}

async function callOpenAI(
  systemPrompt: string,
  userPrompt: string,
  apiKey: string,
  model: string,
  signal: AbortSignal
): Promise<string> {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal,
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new Error(
        `OpenAI API key was rejected (HTTP ${res.status}). Check OPENAI_API_KEY in .env.local, configure GEMINI_API_KEY, or use Demo Mode.`
      );
    }
    throw new Error(`OpenAI API request failed (HTTP ${res.status}).`);
  }

  const data = (await res.json()) as {
    choices?: Array<{
      message?: { content?: string };
    }>;
  };
  const text = data.choices?.[0]?.message?.content;
  if (!text) {
    throw new Error("OpenAI API returned an empty response.");
  }
  return text;
}

function selectActiveProvider():
  | { provider: "gemini"; apiKey: string; model: string }
  | { provider: "openai"; apiKey: string; model: string }
  | null {
  const preferred = (process.env.AI_PROVIDER || "").toLowerCase();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (preferred === "openai" && openaiKey) {
    return {
      provider: "openai",
      apiKey: openaiKey,
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    };
  }
  if (geminiKey) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    };
  }
  if (openaiKey) {
    return {
      provider: "openai",
      apiKey: openaiKey,
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    };
  }
  return null;
}

export async function POST(req: Request) {
  // Feature #10: Protect /api/analyse against quota abuse (12 req / min / IP)
  const limit = checkRateLimit(req, {
    namespace: "analyse",
    limit: 12,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return rateLimitExceededResponse(limit);
  }
  const rateHeaders = buildRateLimitHeaders(limit);

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsedInput = AnalyseRequestSchema.safeParse(rawBody);
  if (!parsedInput.success) {
    return NextResponse.json(
      {
        error:
          parsedInput.error.issues[0]?.message ||
          "Please provide a valid client request.",
      },
      { status: 400 }
    );
  }

  const { requestText, category, categoryMode, forceDemo } = parsedInput.data;

  // Explicit Demo Mode requested by user
  if (forceDemo) {
    const demoResult = runDemoAnalysis(
      requestText,
      category,
      categoryMode,
      "Generated locally with rule-based extraction. No external AI call was made. Add GEMINI_API_KEY or OPENAI_API_KEY for live AI analysis."
    );
    return NextResponse.json(demoResult, {
      headers: { "Cache-Control": "no-store", ...rateHeaders },
    });
  }

  const providerInfo = selectActiveProvider();

  if (!providerInfo) {
    return NextResponse.json(
      {
        error:
          "No AI API key is configured on the server. Add GEMINI_API_KEY or OPENAI_API_KEY to .env.local for live AI analysis, or run the clearly labelled Demo Mode.",
        code: "MISSING_API_KEY",
      },
      { status: 503 }
    );
  }

  const localAuto = detectProjectCategory(requestText);
  const categoryHint: ProjectCategory | null =
    categoryMode === "manual"
      ? category ?? null
      : category ?? localAuto.suggestedCategory ?? null;

  const systemPrompt = buildSystemPrompt(categoryHint, categoryMode);
  const userPrompt = buildUserPrompt(requestText);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const rawModelText =
      providerInfo.provider === "gemini"
        ? await callGemini(
            systemPrompt,
            userPrompt,
            providerInfo.apiKey,
            providerInfo.model,
            controller.signal
          )
        : await callOpenAI(
            systemPrompt,
            userPrompt,
            providerInfo.apiKey,
            providerInfo.model,
            controller.signal
          );

    const jsonStr = extractJsonObject(rawModelText);
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(jsonStr);
    } catch {
      return NextResponse.json(
        {
          error:
            "The AI model returned malformed JSON. Please retry the analysis.",
          code: "INVALID_AI_RESPONSE",
        },
        { status: 502 }
      );
    }

    const validated = RawAnalysisResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      return NextResponse.json(
        {
          error:
            "The AI response did not pass BriefReady's strict schema validation. Please retry.",
          code: "SCHEMA_VALIDATION_FAILED",
        },
        { status: 502 }
      );
    }

    const data = validated.data;

    // Programmatically verify every single evidence quote against the exact source text
    let unverifiedEvidenceCount = 0;
    const verifiedFindings: Finding[] = data.findings.map((f, idx) => {
      if (f.status === "MISSING") {
        return {
          id: f.id || generateId(`f${idx}`),
          title: f.title,
          requirementType: f.requirementType,
          status: "MISSING",
          originalStatus: "MISSING",
          explanation: f.explanation,
          evidenceQuote: null,
          verifiedQuote: null,
          evidenceVerification: "not_applicable",
          sourceType: "Original Request",
          priority: f.priority,
          whyClassified: f.whyClassified,
          suggestedQuestion: f.suggestedQuestion,
          impactAreas: f.impactAreas,
          matchRange: null,
        };
      }

      const match = verifyEvidenceQuote(f.evidenceQuote, requestText);
      if (!match.verified || !match.matchedQuote) {
        unverifiedEvidenceCount += 1;
        return {
          id: f.id || generateId(`f${idx}`),
          title: f.title,
          requirementType: f.requirementType,
          // Never allow an unverified quote to stand as CONFIRMED without flagging
          status: f.status === "CONFIRMED" ? "UNCLEAR" : f.status,
          originalStatus: f.status,
          explanation: f.explanation,
          evidenceQuote: f.evidenceQuote,
          verifiedQuote: null,
          evidenceVerification: "unverified",
          sourceType: "Original Request",
          priority: f.priority,
          whyClassified: `${f.whyClassified} (Note: Returned quote could not be matched verbatim against the original request, so it is NOT marked as verified evidence.)`,
          suggestedQuestion:
            f.suggestedQuestion ||
            `Could you confirm whether "${f.title}" is explicitly required?`,
          impactAreas: f.impactAreas,
          matchRange: null,
        };
      }

      return {
        id: f.id || generateId(`f${idx}`),
        title: f.title,
        requirementType: f.requirementType,
        status: f.status,
        originalStatus: f.status,
        explanation: f.explanation,
        evidenceQuote: match.matchedQuote,
        verifiedQuote: match.matchedQuote,
        evidenceVerification: "verified",
        sourceType: "Original Request",
        priority: f.priority,
        whyClassified: f.whyClassified,
        suggestedQuestion: f.suggestedQuestion,
        impactAreas: f.impactAreas,
        matchRange: match.range,
      };
    });

    const verifiedVagueness: VaguenessItem[] = data.vaguenessItems.map(
      (v, idx) => {
        const match = verifyEvidenceQuote(v.phrase, requestText);
        return {
          id: v.id || generateId(`v${idx}`),
          phrase: match.matchedQuote ?? v.phrase,
          verifiedInSource: match.verified,
          whyAmbiguous: v.whyAmbiguous,
          needsClarification: v.needsClarification,
          suggestedQuestion: v.suggestedQuestion,
          impactAreas: v.impactAreas,
          priority: v.priority,
          matchRange: match.range,
        };
      }
    );

    const resolvedCategory: ProjectCategory =
      categoryMode === "manual" && category
        ? category
        : data.detectedCategory ?? category ?? localAuto.suggestedCategory ?? "Other";

    const result: AnalysisResult = {
      id: generateId("analysis"),
      originalRequest: requestText,
      projectTitle: data.projectTitle,
      executiveSummary: data.executiveSummary,
      category: resolvedCategory,
      categoryMode,
      categoryConfidence:
        categoryMode === "manual"
          ? "high"
          : data.categoryConfidence ?? localAuto.confidence,
      categorySignals:
        categoryMode === "manual"
          ? [`Manually selected: ${resolvedCategory}`]
          : data.categorySignals && data.categorySignals.length > 0
            ? data.categorySignals
            : localAuto.signals,
      analyzedAt: new Date().toISOString(),
      engineMode:
        providerInfo.provider === "gemini" ? "live-gemini" : "live-openai",
      modelName: providerInfo.model,
      findings: verifiedFindings,
      vaguenessItems: verifiedVagueness,
      assumptionsAvoided: data.assumptionsAvoided,
      unverifiedEvidenceCount,
      isDemo: false,
    };

    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store", ...rateHeaders },
    });
  } catch (err) {
    const isAbort =
      err instanceof Error &&
      (err.name === "AbortError" || err.message.toLowerCase().includes("abort"));
    if (isAbort) {
      return NextResponse.json(
        {
          error:
            "The AI analysis timed out after 28 seconds. Please retry or preview in Demo Mode.",
          code: "TIMEOUT",
        },
        { status: 504 }
      );
    }

    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Unexpected error while analysing the request.",
        code: "PROVIDER_ERROR",
      },
      { status: 502 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
