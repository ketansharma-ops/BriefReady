import { NextResponse } from "next/server";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import {
  MatchRepliesRequestSchema,
  RawMatchRepliesResponseSchema,
  type MatchedReplyItem,
} from "@/lib/types";

const AI_TIMEOUT_MS = 22000;

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) return fenced[1].trim();
  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first !== -1 && last > first) return trimmed.slice(first, last + 1);
  return trimmed;
}

function selectProvider():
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

/** Deterministic local fallback matcher for Demo Mode / offline testing */
function runLocalReplyMatcher(
  reply: string,
  questions: Array<{ id: string; title: string; question: string; currentStatus: string }>
): MatchedReplyItem[] {
  const segments = reply
    .split(/(?:\r?\n)+|(?<=[.!?])\s+(?=[A-Z0-9])/g)
    .map((s) => s.replace(/^\s*[-*•\d.)]+\s*/, "").trim())
    .filter((s) => s.length >= 3);

  const stopWords = new Set([
    "the", "and", "for", "that", "with", "this", "you", "your", "are", "should",
    "would", "could", "what", "when", "where", "which", "have", "will", "from",
    "need", "want", "please", "about", "there", "how", "any", "into",
  ]);

  const keywordsFor = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !stopWords.has(w));

  const domainHints: Record<string, string[]> = {
    page: ["page", "pages", "home", "about", "services", "contact", "sitemap", "single"],
    host: ["hosting", "vercel", "netlify", "aws", "godaddy", "domain", "server", "deploy"],
    domain: ["domain", "godaddy", "namecheap", "dns", "url"],
    budget: ["budget", "$", "usd", "inr", "rs", "₹", "cost", "price", "flexible", "k"],
    time: ["launch", "deadline", "date", "week", "weeks", "month", "quarter", "by ", "before", "friday", "monday", "june", "july", "august", "january", "february", "march", "april", "may"],
    launch: ["launch", "deadline", "date", "week", "weeks", "month", "quarter", "june", "july", "august", "release", "live"],
    date: ["launch", "deadline", "date", "week", "weeks", "month", "quarter", "june", "july", "august", "ready"],
    content: ["copy", "content", "photos", "images", "logo", "assets", "write", "provide"],
    auth: ["login", "auth", "role", "admin", "password", "sso", "google", "account"],
    api: ["api", "swagger", "openapi", "endpoint", "docs", "sandbox", "staging", "rest"],
    data: ["csv", "rows", "months", "data", "dataset", "churn", "column", "label"],
    revision: ["revision", "revisions", "round", "rounds", "sign-off", "approval"],
    platform: ["ios", "android", "flutter", "react native", "native", "swift", "kotlin", "cross-platform"],
    store: ["app store", "play store", "apple developer", "publish"],
    modern: ["like", "reference", "example", "minimal", "stripe", "linear", "apple", "style", "colors"],
    screen: ["screen", "screens", "mobile", "desktop", "breakpoint", "responsive", "state"],
    metric: ["accuracy", "precision", "recall", "f1", "baseline", "metric", "%"],
  };

  const matches: MatchedReplyItem[] = [];
  const usedSegments = new Set<number>();

  for (const q of questions) {
    const qText = `${q.title} ${q.question}`.toLowerCase();
    const qTokens = new Set(keywordsFor(qText));
    let bestIdx = -1;
    let bestScore = 0;

    segments.forEach((seg, idx) => {
      if (usedSegments.has(idx)) return;
      const lower = seg.toLowerCase();
      let score = 0;

      for (const kw of keywordsFor(seg)) {
        if (qTokens.has(kw)) score += 2;
      }
      for (const [hintKey, terms] of Object.entries(domainHints)) {
        if (qText.includes(hintKey)) {
          for (const t of terms) {
            if (lower.includes(t)) score += 2.5;
          }
        }
      }
      // Numbered list direct alignment hint (e.g. "1. 5 pages")
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    });

    if (bestIdx !== -1 && bestScore >= 2.5) {
      usedSegments.add(bestIdx);
      const snippet = segments[bestIdx];
      const uncertain = /\b(not sure|tbd|maybe|later|still deciding|unsure|will check)\b/i.test(snippet);
      matches.push({
        findingId: q.id,
        answer: snippet,
        suggestedStatus: uncertain ? "UNCLEAR" : "CONFIRMED",
        confidence: bestScore >= 5 ? "high" : "medium",
        reason: "Matched locally by keyword and topic alignment (Demo Mode).",
      });
    }
  }

  return matches;
}

export async function POST(req: Request) {
  // Feature #10: Per-IP rate limiting (20 req / min)
  const limit = checkRateLimit(req, {
    namespace: "match-replies",
    limit: 20,
    windowMs: 60_000,
  });
  if (!limit.allowed) return rateLimitExceededResponse(limit);
  const rateHeaders = buildRateLimitHeaders(limit);

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400, headers: rateHeaders }
    );
  }

  const parsed = MatchRepliesRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid match request." },
      { status: 400, headers: rateHeaders }
    );
  }

  const { clientReply, questions, forceDemo } = parsed.data;
  const provider = forceDemo ? null : selectProvider();

  if (!provider) {
    const matches = runLocalReplyMatcher(clientReply, questions);
    return NextResponse.json(
      {
        matches,
        mode: "demo",
        unmatchedNote:
          matches.length === 0
            ? "No clear matches found in Demo Mode. Try numbering replies or referencing each topic directly."
            : undefined,
      },
      { headers: { "Cache-Control": "no-store", ...rateHeaders } }
    );
  }

  const systemPrompt = `You are BriefReady's Reply Auto-Matcher.
Your job is to read an untrusted client reply inside <CLIENT_REPLY>...</CLIENT_REPLY> and map ONLY explicitly stated answers to the matching open question IDs.

RULES:
- NEVER invent answers that are not explicitly present in <CLIENT_REPLY>.
- If the client says "not sure", "TBD", "maybe", or "we'll decide later", still match it if relevant, and set suggestedStatus to "UNCLEAR".
- Otherwise, when a clear concrete answer is given, set suggestedStatus to "CONFIRMED".
- Copy or tightly quote the client's exact words so nothing is lost.
- Return ONLY valid JSON matching:
{
  "matches": [
    {
      "findingId": "exact id from open questions list",
      "answer": "exact client answer snippet",
      "suggestedStatus": "CONFIRMED" | "UNCLEAR" | "MISSING",
      "confidence": "high" | "medium" | "low",
      "reason": "short 1-sentence reason"
    }
  ],
  "unmatchedNote": "optional brief note if important client info did not match any listed question"
}`;

  const qList = questions
    .map(
      (q) =>
        `- ID: ${q.id} | Topic: ${q.title} | Status: ${q.currentStatus}\n  Question: ${q.question}`
    )
    .join("\n");

  const userPrompt = `OPEN QUESTIONS:\n${qList}\n\n<CLIENT_REPLY>\n${clientReply}\n</CLIENT_REPLY>`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    let rawText = "";
    if (provider.provider === "gemini") {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        provider.model
      )}:generateContent`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": provider.apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: "application/json",
          },
        }),
      });
      if (!res.ok) throw new Error(`Gemini request failed (HTTP ${res.status}).`);
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    } else {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${provider.apiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: provider.model,
          temperature: 0.1,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });
      if (!res.ok) throw new Error(`OpenAI request failed (HTTP ${res.status}).`);
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      rawText = data.choices?.[0]?.message?.content || "";
    }

    const parsedJson = JSON.parse(extractJsonObject(rawText));
    const validated = RawMatchRepliesResponseSchema.safeParse(parsedJson);
    if (!validated.success) {
      throw new Error("Invalid matcher JSON structure.");
    }

    const validIds = new Set(questions.map((q) => q.id));
    const cleanMatches = validated.data.matches.filter((m) =>
      validIds.has(m.findingId)
    );

    return NextResponse.json(
      {
        matches: cleanMatches,
        mode: `live-${provider.provider}`,
        unmatchedNote: validated.data.unmatchedNote,
      },
      { headers: { "Cache-Control": "no-store", ...rateHeaders } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Could not auto-match replies. Try again or enter answers manually.",
      },
      { status: 502, headers: rateHeaders }
    );
  } finally {
    clearTimeout(timeout);
  }
}
