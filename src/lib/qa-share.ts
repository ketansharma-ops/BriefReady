import type {
  AnalysisResult,
  ShareableAnswerPayload,
  ShareableQaPayload,
} from "./types";

function utf8ToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToUtf8(encoded: string): string {
  let b64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4 !== 0) {
    b64 += "=";
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function buildShareableQaPayload(
  analysis: AnalysisResult,
  studioName?: string
): ShareableQaPayload {
  const openFindings = analysis.findings.filter(
    (f) => f.status === "UNCLEAR" || f.status === "MISSING"
  );
  return {
    v: 1,
    projectTitle: analysis.projectTitle,
    category: analysis.category,
    studioName: studioName?.trim() || undefined,
    createdAt: new Date().toISOString(),
    questions: openFindings.map((f) => ({
      id: f.id,
      title: f.title,
      status: f.status,
      priority: f.priority,
      question:
        f.suggestedQuestion || `Could you clarify expectations for "${f.title}"?`,
      context: f.explanation,
    })),
  };
}

export function encodeShareableQa(payload: ShareableQaPayload): string {
  return utf8ToBase64Url(JSON.stringify(payload));
}

export function decodeShareableQa(token: string): ShareableQaPayload | null {
  try {
    const json = base64UrlToUtf8(token.trim());
    const parsed = JSON.parse(json) as ShareableQaPayload;
    if (
      !parsed ||
      parsed.v !== 1 ||
      typeof parsed.projectTitle !== "string" ||
      !Array.isArray(parsed.questions)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function encodeClientAnswers(payload: ShareableAnswerPayload): string {
  return `BR-ANSWERS:${utf8ToBase64Url(JSON.stringify(payload))}`;
}

export function decodeClientAnswers(raw: string): ShareableAnswerPayload | null {
  try {
    const trimmed = raw.trim();
    const match = trimmed.match(/BR-ANSWERS:([A-Za-z0-9\-_]+)/);
    const token = match ? match[1] : trimmed;
    const json = base64UrlToUtf8(token);
    const parsed = JSON.parse(json) as ShareableAnswerPayload;
    if (
      !parsed ||
      parsed.v !== 1 ||
      !Array.isArray(parsed.answers)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
