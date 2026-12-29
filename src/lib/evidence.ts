export interface QuoteMatchResult {
  verified: boolean;
  matchedQuote: string | null;
  range: { start: number; end: number } | null;
}

/**
 * Programmatically verifies whether a proposed evidence quote exists inside
 * the source text. Returns the exact substring from the original source and
 * character offsets when matched.
 *
 * Strictly rejects paraphrased or fabricated quotes so BriefReady never
 * presents unverified wording as confirmed evidence.
 */
export function verifyEvidenceQuote(
  quote: string | null | undefined,
  sourceText: string
): QuoteMatchResult {
  if (!quote || !sourceText) {
    return { verified: false, matchedQuote: null, range: null };
  }

  const trimmedQuote = quote
    .trim()
    .replace(/^[“"'`]+|[”"'`]+$/g, "")
    .trim();

  if (trimmedQuote.length < 2) {
    return { verified: false, matchedQuote: null, range: null };
  }

  // 1. Exact literal match
  const exactIdx = sourceText.indexOf(trimmedQuote);
  if (exactIdx !== -1) {
    return {
      verified: true,
      matchedQuote: sourceText.slice(exactIdx, exactIdx + trimmedQuote.length),
      range: { start: exactIdx, end: exactIdx + trimmedQuote.length },
    };
  }

  // 2. Case-insensitive literal match
  const lowerSource = sourceText.toLowerCase();
  const lowerQuote = trimmedQuote.toLowerCase();
  const ciIdx = lowerSource.indexOf(lowerQuote);
  if (ciIdx !== -1) {
    return {
      verified: true,
      matchedQuote: sourceText.slice(ciIdx, ciIdx + trimmedQuote.length),
      range: { start: ciIdx, end: ciIdx + trimmedQuote.length },
    };
  }

  // 3. Whitespace- and curly-quote-normalized match with index map back to source
  const normalizedChars: string[] = [];
  const indexMap: number[] = [];
  let prevSpace = false;

  for (let i = 0; i < sourceText.length; i++) {
    let ch = sourceText[i];
    if (ch === "“" || ch === "”") ch = '"';
    else if (ch === "‘" || ch === "’") ch = "'";
    else if (ch === "—" || ch === "–") ch = "-";

    if (/\s/.test(ch)) {
      if (!prevSpace && normalizedChars.length > 0) {
        normalizedChars.push(" ");
        indexMap.push(i);
        prevSpace = true;
      }
    } else {
      normalizedChars.push(ch.toLowerCase());
      indexMap.push(i);
      prevSpace = false;
    }
  }

  const normSource = normalizedChars.join("");
  const normQuote = trimmedQuote
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[—–]/g, "-")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();

  const normIdx = normSource.indexOf(normQuote);
  if (normIdx !== -1 && normQuote.length >= 3) {
    const start = indexMap[normIdx];
    const endIdx = normIdx + normQuote.length - 1;
    const end = (indexMap[endIdx] ?? start) + 1;
    return {
      verified: true,
      matchedQuote: sourceText.slice(start, end),
      range: { start, end },
    };
  }

  return { verified: false, matchedQuote: null, range: null };
}

export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

export function splitTextByRange(
  sourceText: string,
  range: { start: number; end: number } | null | undefined
): HighlightSegment[] {
  if (!range || range.start < 0 || range.end <= range.start || range.end > sourceText.length) {
    return [{ text: sourceText, highlighted: false }];
  }
  const segments: HighlightSegment[] = [];
  if (range.start > 0) {
    segments.push({ text: sourceText.slice(0, range.start), highlighted: false });
  }
  segments.push({
    text: sourceText.slice(range.start, range.end),
    highlighted: true,
  });
  if (range.end < sourceText.length) {
    segments.push({ text: sourceText.slice(range.end), highlighted: false });
  }
  return segments;
}
