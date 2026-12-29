"use client";

import React, { useRef } from "react";
import {
  ArrowRight,
  ClipboardPaste,
  Trash2,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import { SAMPLE_REQUESTS } from "@/lib/examples";
import { MAX_REQUEST_CHARS } from "@/lib/types";
import { cn } from "@/lib/utils";

interface WorkspaceSectionProps {
  requestText: string;
  onChangeRequestText: (val: string) => void;
  validationError: string | null;
  isAnalysing: boolean;
  onOpenSetup: () => void;
  onPasteSuccess?: () => void;
  hasExistingResults: boolean;
  onResumeResults?: () => void;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export function WorkspaceSection({
  requestText,
  onChangeRequestText,
  validationError,
  isAnalysing,
  onOpenSetup,
  onPasteSuccess,
  hasExistingResults,
  onResumeResults,
  textareaRef,
}: WorkspaceSectionProps) {
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const editorRef = textareaRef ?? internalRef;

  const charCount = requestText.length;
  const nearLimit = charCount > MAX_REQUEST_CHARS * 0.85;

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        onChangeRequestText(text.slice(0, MAX_REQUEST_CHARS));
        onPasteSuccess?.();
        editorRef.current?.focus();
      }
    } catch {
      editorRef.current?.focus();
    }
  };

  return (
    <section
      id="workspace"
      className="border-b border-[var(--br-border)] bg-[var(--br-bg)] py-12 lg:py-16 scroll-mt-16"
    >
      <div className="max-w-[880px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2.5">
          <span className="label-meta text-[var(--br-accent)]">
            Step 01 · Paste Client Message
          </span>
          <h2 className="font-display text-3xl sm:text-4xl leading-tight text-[var(--br-ink)]">
            Let&apos;s make your project clear.
          </h2>
          <p className="text-[var(--br-ink-2)] text-[15px] max-w-xl mx-auto leading-relaxed">
            Paste your client&apos;s request below. Next, a quick popup lets you
            confirm the category before opening your guided 5-step workspace.
          </p>
        </div>

        {/* Clean Single-Focus Input Card */}
        <div className="border border-[var(--br-border)] bg-[var(--br-surface)] overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[var(--br-accent)]" />
              <label
                htmlFor="client-request-input"
                className="text-xs font-semibold tracking-[0.04em] uppercase"
              >
                Original Client Request
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePaste}
                disabled={isAnalysing}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--br-dark-border)] hover:border-[var(--br-accent)] text-[var(--br-dark-ink)] text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                Paste
              </button>
              <button
                type="button"
                onClick={() => onChangeRequestText("")}
                disabled={isAnalysing || requestText.length === 0}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--br-dark-border)] hover:border-[var(--br-accent)] text-[var(--br-dark-ink)] text-xs font-medium transition-colors cursor-pointer disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
          </div>

          <textarea
            ref={editorRef}
            id="client-request-input"
            value={requestText}
            onChange={(e) =>
              onChangeRequestText(e.target.value.slice(0, MAX_REQUEST_CHARS))
            }
            disabled={isAnalysing}
            rows={7}
            placeholder={
              "Paste your client's message here...\n\nExample: I need a modern website for my business. It should have a homepage, services section and contact form. I want it completed as soon as possible."
            }
            className={cn(
              "w-full min-h-[200px] resize-y bg-[var(--br-surface)] text-[var(--br-ink)] placeholder:text-[var(--br-muted)] px-5 py-4 text-[15px] leading-[1.68] focus:outline-none focus:ring-1 focus:ring-[var(--br-accent)] focus:ring-inset disabled:opacity-60",
              validationError && "ring-1 ring-[var(--br-accent)] ring-inset"
            )}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 bg-[var(--br-card)] border-t border-[var(--br-border)] px-4 py-2.5">
            <span className="text-xs text-[var(--br-muted)]">
              Guest mode · Draft saved locally in your browser.
            </span>
            <span
              className={cn(
                "text-xs tabular-nums font-medium",
                nearLimit ? "text-[var(--br-accent)]" : "text-[var(--br-muted)]"
              )}
            >
              {charCount.toLocaleString()} / {MAX_REQUEST_CHARS.toLocaleString()} chars
            </span>
          </div>
        </div>

        {validationError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 px-4 py-3 bg-[var(--br-accent-soft)] border border-[var(--br-accent)] text-[var(--br-ink)] text-sm"
          >
            <AlertCircle className="w-4 h-4 text-[var(--br-accent)] shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Primary Action Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onOpenSetup}
            disabled={isAnalysing}
            className="inline-flex items-center justify-center gap-2.5 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] disabled:opacity-60 text-white font-semibold text-sm px-8 py-3.5 transition-all hover:-translate-y-0.5 cursor-pointer br-focus"
          >
            Continue to Analysis
            <ArrowRight className="w-4 h-4" />
          </button>

          {hasExistingResults && onResumeResults && (
            <button
              type="button"
              onClick={onResumeResults}
              className="inline-flex items-center justify-center gap-2 bg-[var(--br-surface)] hover:bg-[var(--br-card)] text-[var(--br-ink)] border border-[var(--br-border-strong)] font-semibold text-sm px-6 py-3.5 transition-colors cursor-pointer"
            >
              Resume Last Analysis
            </button>
          )}
        </div>

        {/* Sample Requests */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--br-muted)] mr-1">
            <Sparkles className="w-3.5 h-3.5 text-[var(--br-accent)]" />
            Try sample:
          </span>
          {SAMPLE_REQUESTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={isAnalysing}
              onClick={() => {
                onChangeRequestText(sample.text);
                editorRef.current?.focus();
              }}
              className="px-3 py-1.5 bg-[var(--br-surface)] hover:bg-[var(--br-card)] border border-[var(--br-border)] hover:border-[var(--br-border-strong)] text-xs font-medium text-[var(--br-ink)] transition-colors cursor-pointer disabled:opacity-50"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
