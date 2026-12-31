import { NextResponse } from "next/server";
import {
  buildRateLimitHeaders,
  checkRateLimit,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB ceiling for serverless safety

const ALLOWED_MIME_TYPES = new Set([
  // Screenshots / images
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/heic",
  "image/heif",
  // Voice notes / audio
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/m4a",
  "audio/mp4",
  "audio/x-m4a",
  "audio/ogg",
  "audio/webm",
  // Documents
  "application/pdf",
]);

function normalizeMime(mime: string, fileName: string): string {
  const lower = mime.toLowerCase();
  if (lower === "audio/mp3") return "audio/mpeg";
  if (lower === "audio/x-m4a" || lower === "audio/m4a") return "audio/mp4";
  if (lower && ALLOWED_MIME_TYPES.has(lower)) return lower;

  const ext = fileName.toLowerCase().split(".").pop() || "";
  if (ext === "pdf") return "application/pdf";
  if (ext === "png") return "image/png";
  if (ext === "jpg" || ext === "jpeg") return "image/jpeg";
  if (ext === "webp") return "image/webp";
  if (ext === "mp3") return "audio/mpeg";
  if (ext === "wav") return "audio/wav";
  if (ext === "m4a") return "audio/mp4";
  if (ext === "ogg") return "audio/ogg";
  if (ext === "webm") return "audio/webm";
  return lower;
}

export async function POST(req: Request) {
  // Feature #10: Stricter per-IP rate limit for heavier multimodal uploads (8 req / min)
  const limit = checkRateLimit(req, {
    namespace: "extract-input",
    limit: 8,
    windowMs: 60_000,
  });
  if (!limit.allowed) return rateLimitExceededResponse(limit);
  const rateHeaders = buildRateLimitHeaders(limit);

  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!geminiKey) {
    return NextResponse.json(
      {
        error:
          "Screenshot, audio, and PDF extraction requires GEMINI_API_KEY on the server. Paste the text directly or configure GEMINI_API_KEY in .env.local / Vercel.",
        code: "MISSING_GEMINI_KEY",
      },
      { status: 503, headers: rateHeaders }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data file upload." },
      { status: 400, headers: rateHeaders }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "No file uploaded." },
      { status: 400, headers: rateHeaders }
    );
  }

  if (file.size === 0) {
    return NextResponse.json(
      { error: "Uploaded file is empty." },
      { status: 400, headers: rateHeaders }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File is too large. Please upload a file under 8 MB." },
      { status: 413, headers: rateHeaders }
    );
  }

  const mimeType = normalizeMime(file.type || "", file.name || "");
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return NextResponse.json(
      {
        error:
          "Unsupported file format. Upload a PNG/JPG/WEBP screenshot, MP3/WAV/M4A/OGG/WEBM voice note, or PDF.",
      },
      { status: 400, headers: rateHeaders }
    );
  }

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const bytes = Buffer.from(await file.arrayBuffer());
  const base64Data = bytes.toString("base64");

  const instruction =
    mimeType.startsWith("audio/")
      ? "Transcribe the client's voice message accurately word-for-word. Do NOT invent requirements, summarize away details, or add commentary. Output ONLY the plain verbatim transcript text."
      : mimeType === "application/pdf"
        ? "Extract the exact project request and requirement text from this PDF document verbatim. Preserve bullet lists and wording faithfully. Do NOT add assumptions, analysis, or extra commentary. Output ONLY the extracted text."
        : "Read this screenshot of a client message/chat faithfully and transcribe the client's words verbatim in reading order. Do NOT invent requirements, summarize, or add analysis. If it is a chat screenshot, include sender labels only when needed for clarity. Output ONLY the extracted message text.";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": geminiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: instruction },
              {
                inlineData: {
                  mimeType,
                  data: base64Data,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0,
        },
      }),
    });

    if (!res.ok) {
      let detail = "";
      try {
        const err = (await res.json()) as { error?: { message?: string } };
        if (err?.error?.message) detail = ` ${err.error.message}`;
      } catch {
        // Ignore
      }
      return NextResponse.json(
        { error: `Extraction failed (HTTP ${res.status}).${detail}` },
        { status: 502, headers: rateHeaders }
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const extractedText =
      data.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || "")
        .join("\n")
        .trim() || "";

    if (!extractedText) {
      return NextResponse.json(
        {
          error:
            "No readable client text could be extracted from this file. Please try a clearer image/audio or paste the text manually.",
        },
        { status: 422, headers: rateHeaders }
      );
    }

    return NextResponse.json(
      {
        extractedText: extractedText.slice(0, 12000),
        fileName: file.name,
        mimeType,
        kind: mimeType.startsWith("audio/")
          ? "audio"
          : mimeType === "application/pdf"
            ? "pdf"
            : "image",
      },
      { headers: { "Cache-Control": "no-store", ...rateHeaders } }
    );
  } catch (err) {
    const isAbort =
      err instanceof Error &&
      (err.name === "AbortError" || err.message.toLowerCase().includes("abort"));
    return NextResponse.json(
      {
        error: isAbort
          ? "File extraction timed out. Try a smaller file or paste the text directly."
          : err instanceof Error
            ? err.message
            : "Unexpected error while extracting text.",
      },
      { status: isAbort ? 504 : 502, headers: rateHeaders }
    );
  } finally {
    clearTimeout(timeout);
  }
}
