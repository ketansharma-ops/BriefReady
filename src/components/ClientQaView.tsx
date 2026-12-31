"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, Send, AlertCircle, ArrowLeft } from "lucide-react";
import { decodeShareableQa, encodeClientAnswers } from "@/lib/qa-share";
import { copyToClipboard } from "@/lib/utils";
import { BrandMark } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

interface ClientQaViewProps {
  token: string | null;
}

export function ClientQaView({ token }: ClientQaViewProps) {
  const payload = useMemo(
    () => (token ? decodeShareableQa(token) : null),
    [token]
  );

  const [clientName, setClientName] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!payload) {
    return (
      <div className="min-h-screen bg-[var(--br-bg)] text-[var(--br-ink)] flex flex-col">
        <header className="border-b border-[var(--br-border)] bg-[var(--br-surface)]">
          <div className="max-w-[780px] mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandMark className="w-7 h-7" />
              <span className="font-display text-lg font-extrabold">BriefReady</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[var(--br-surface)] border border-[var(--br-border)] p-8 text-center space-y-4">
            <AlertCircle className="w-8 h-8 text-[var(--br-accent)] mx-auto" />
            <h1 className="font-display text-2xl">Invalid or missing Q&amp;A link</h1>
            <p className="text-sm text-[var(--br-ink-2)] leading-relaxed">
              This clarification link looks incomplete or corrupted. Ask the project
              sender to copy a fresh link from BriefReady Step 03.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--br-accent)] text-white text-xs font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Open BriefReady
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const answeredCount = payload.questions.filter(
    (q) => (answers[q.id] || "").trim().length > 0
  ).length;

  const handleGenerate = async () => {
    const code = encodeClientAnswers({
      v: 1,
      projectTitle: payload.projectTitle,
      submittedAt: new Date().toISOString(),
      clientName: clientName.trim() || undefined,
      answers: payload.questions
        .map((q) => ({ id: q.id, answer: (answers[q.id] || "").trim() }))
        .filter((a) => a.answer.length > 0),
    });
    setGeneratedCode(code);
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleCopyPlainReply = async () => {
    const lines = [
      `Replies for: ${payload.projectTitle}`,
      clientName.trim() ? `From: ${clientName.trim()}` : "",
      "",
      ...payload.questions.map((q, i) => {
        const a = (answers[q.id] || "").trim() || "(To be confirmed)";
        return `${i + 1}. ${q.title}: ${a}`;
      }),
      "",
      generatedCode ? generatedCode : "",
    ]
      .filter((l, idx, arr) => !(l === "" && arr[idx - 1] === ""))
      .join("\n");

    const ok = await copyToClipboard(lines);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--br-bg)] text-[var(--br-ink)] flex flex-col">
      <header className="sticky top-0 z-20 border-b border-[var(--br-border)] bg-[var(--br-header-bg)] backdrop-blur-sm">
        <div className="max-w-[780px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-7 h-7" />
            <div className="leading-tight">
              <span className="font-display text-sm font-extrabold block">
                {payload.studioName || "BriefReady"}
              </span>
              <span className="text-[11px] text-[var(--br-muted)]">
                Client Clarification Sheet
              </span>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 max-w-[780px] w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Intro */}
        <div className="space-y-3 pb-6 border-b border-[var(--br-border)]">
          <span className="inline-block px-2.5 py-1 bg-[var(--br-accent-soft)] text-[var(--br-accent)] border border-[var(--br-peach-border)] label-meta">
            {payload.category} · {payload.questions.length} Open Question
            {payload.questions.length === 1 ? "" : "s"}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl leading-tight">
            {payload.projectTitle}
          </h1>
          <p className="text-sm sm:text-[15px] text-[var(--br-ink-2)] leading-relaxed">
            Answer whichever questions you can below so we can finalize the project
            brief with zero guesswork. Anything left blank simply stays marked{" "}
            <strong className="text-[var(--br-ink)]">&ldquo;To be confirmed.&rdquo;</strong>
          </p>
        </div>

        {/* Optional client name */}
        <div className="space-y-1.5">
          <label
            htmlFor="client-name"
            className="text-xs font-semibold text-[var(--br-muted)] uppercase tracking-[0.05em]"
          >
            Your Name (Optional)
          </label>
          <input
            id="client-name"
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="e.g., Priya Nair"
            className="w-full max-w-sm bg-[var(--br-surface)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3.5 py-2.5 text-sm focus:outline-none"
          />
        </div>

        {/* Question list */}
        <div className="space-y-4">
          {payload.questions.map((q, idx) => (
            <div
              key={q.id}
              className="bg-[var(--br-surface)] border border-[var(--br-border)] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[var(--br-accent)] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="text-xs font-semibold text-[var(--br-muted)] uppercase tracking-[0.04em]">
                    {q.title}
                  </span>
                </div>
                <span className="text-[11px] font-semibold px-2 py-0.5 bg-[var(--br-peach)] text-[var(--br-peach-ink)]">
                  {q.priority} priority
                </span>
              </div>

              <p className="text-[15px] font-semibold text-[var(--br-ink)] leading-snug">
                {q.question}
              </p>
              <p className="text-xs text-[var(--br-muted)] leading-relaxed">
                {q.context}
              </p>
              <textarea
                rows={2}
                value={answers[q.id] || ""}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                placeholder="Type your answer (or leave blank if still to be confirmed)..."
                className="w-full bg-[var(--br-bg)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3.5 py-2.5 text-sm focus:outline-none"
              />
            </div>
          ))}
        </div>

        {/* Submit / Export Reply Code */}
        <div className="bg-[var(--br-card)] border border-[var(--br-border)] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[var(--br-ink)]">
                {answeredCount} of {payload.questions.length} answered
              </p>
              <p className="text-xs text-[var(--br-muted)]">
                Generates a compact reply code you can paste back over WhatsApp or email.
              </p>
            </div>
            <button
              type="button"
              disabled={answeredCount === 0}
              onClick={handleGenerate}
              className="inline-flex items-center justify-center gap-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] disabled:opacity-40 text-white text-sm font-semibold px-6 py-3 cursor-pointer transition-colors"
            >
              <Send className="w-4 h-4" />
              Prepare Reply Code
            </button>
          </div>

          {generatedCode && (
            <div className="space-y-3 pt-3 border-t border-[var(--br-border)] animate-br-fade-up">
              <div className="flex items-center justify-between gap-2">
                <span className="label-meta text-[var(--br-accent)]">
                  Ready to send back
                </span>
                {copied && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--br-accent)]">
                    <Check className="w-3.5 h-3.5" />
                    Copied to clipboard
                  </span>
                )}
              </div>
              <textarea
                readOnly
                rows={3}
                value={generatedCode}
                className="w-full bg-[var(--br-surface)] border border-[var(--br-border)] p-3 text-xs break-all focus:outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await copyToClipboard(generatedCode);
                    if (ok) {
                      setCopied(true);
                      window.setTimeout(() => setCopied(false), 3000);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Reply Code
                </button>
                <button
                  type="button"
                  onClick={handleCopyPlainReply}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--br-surface)] border border-[var(--br-border-strong)] text-[var(--br-ink)] text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Readable Summary + Code
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
