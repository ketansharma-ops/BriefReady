"use client";

import React, { useMemo, useRef } from "react";
import {
  ArrowRight,
  ClipboardPaste,
  Trash2,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Layers,
  Info,
} from "lucide-react";
import { CATEGORY_CONFIGS, detectProjectCategory } from "@/lib/categories";
import { SAMPLE_REQUESTS } from "@/lib/examples";
import {
  MAX_REQUEST_CHARS,
  type AnalysisApiStatus,
  type ProjectCategory,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface WorkspaceSectionProps {
  requestText: string;
  onChangeRequestText: (val: string) => void;
  categoryMode: "auto" | "manual";
  onChangeCategoryMode: (mode: "auto" | "manual") => void;
  manualCategory: ProjectCategory | null;
  onChangeManualCategory: (cat: ProjectCategory) => void;
  useDemoMode: boolean;
  onChangeUseDemoMode: (v: boolean) => void;
  apiStatus: AnalysisApiStatus | null;
  isAnalysing: boolean;
  validationError: string | null;
  onAnalyse: () => void;
  onPasteSuccess?: () => void;
  hasExistingResults: boolean;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export function WorkspaceSection({
  requestText,
  onChangeRequestText,
  categoryMode,
  onChangeCategoryMode,
  manualCategory,
  onChangeManualCategory,
  useDemoMode,
  onChangeUseDemoMode,
  apiStatus,
  isAnalysing,
  validationError,
  onAnalyse,
  onPasteSuccess,
  hasExistingResults,
  textareaRef,
}: WorkspaceSectionProps) {
  const internalRef = useRef<HTMLTextAreaElement | null>(null);
  const editorRef = textareaRef ?? internalRef;

  const autoDetect = useMemo(
    () => detectProjectCategory(requestText),
    [requestText]
  );

  const charCount = requestText.length;
  const nearLimit = charCount > MAX_REQUEST_CHARS * 0.85;
  const liveAvailable = Boolean(apiStatus?.liveAvailable);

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
      className="border-b border-[var(--br-border)] bg-[var(--br-bg)] py-14 lg:py-20 scroll-mt-16"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="label-meta text-[#F45127] font-semibold">
                Workspace
              </span>
              <span className="w-1 h-1 rounded-full bg-[var(--br-border-strong)]" />
              <span className="text-xs text-[var(--br-muted)]">
                {hasExistingResults
                  ? "Revise or start a new request"
                  : "Guest draft · Saved locally"}
              </span>
            </div>
            <h2 className="font-display text-5xl sm:text-6xl leading-[0.9] text-[var(--br-ink)]">
              Let&apos;s make your project clear.
            </h2>
            <p className="text-[var(--br-ink-secondary)] text-sm sm:text-base max-w-2xl">
              Paste the original client request. We&apos;ll identify what&apos;s
              confirmed, what&apos;s unclear, and what still needs a decision.
            </p>
          </div>

          {/* Engine Switch Pill */}
          <div className="shrink-0">
            {liveAvailable ? (
              <div className="inline-flex p-1 rounded-xl bg-[var(--br-surface-elevated)] border border-[var(--br-border)]">
                <button
                  type="button"
                  onClick={() => onChangeUseDemoMode(false)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
                    !useDemoMode
                      ? "bg-[#F45127] text-white shadow-sm"
                      : "text-[var(--br-muted)] hover:text-[var(--br-ink)]"
                  )}
                >
                  Live AI ({apiStatus?.provider === "gemini" ? "Gemini" : "OpenAI"})
                </button>
                <button
                  type="button"
                  onClick={() => onChangeUseDemoMode(true)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer",
                    useDemoMode
                      ? "bg-[var(--br-peach-bg)] text-[var(--br-peach-ink)]"
                      : "text-[var(--br-muted)] hover:text-[var(--br-ink)]"
                  )}
                >
                  Demo Preview
                </button>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--br-peach-bg)] border border-[var(--br-peach-border)] text-[var(--br-peach-ink)] text-xs font-medium">
                <Info className="w-3.5 h-3.5 shrink-0" />
                Demo Mode active · Add API key for Live AI
              </div>
            )}
          </div>
        </div>

        {/* Main Workspace Surface */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Editor Window */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex-1 flex flex-col rounded-2xl br-surface-card overflow-hidden focus-within:border-[#F45127]/60 focus-within:ring-1 focus-within:ring-[#F45127]/25 transition-all">
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-b border-[var(--br-border)] bg-[var(--br-surface-elevated)]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#F45127]" />
                  <label
                    htmlFor="client-request-input"
                    className="label-meta text-[var(--br-ink-secondary)]"
                  >
                    Original Client Request
                  </label>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePaste}
                    disabled={isAnalysing}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--br-border)] hover:border-[var(--br-border-strong)] hover:bg-[var(--br-surface-hover)] text-[var(--br-ink-secondary)] hover:text-[var(--br-ink)] text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                    Paste
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeRequestText("")}
                    disabled={isAnalysing || requestText.length === 0}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--br-border)] hover:border-[#F45127]/40 hover:bg-[var(--br-surface-hover)] text-[var(--br-muted)] hover:text-[var(--br-ink)] text-xs font-medium transition-colors cursor-pointer disabled:opacity-35"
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
                rows={9}
                placeholder={
                  "Paste your client's message here...\n\nExample: I need a modern website for my business. It should have a homepage, services section and contact form. I want it completed as soon as possible."
                }
                className="flex-1 w-full min-h-[250px] sm:min-h-[290px] resize-y bg-transparent text-[var(--br-ink)] placeholder:text-[var(--br-muted)]/70 px-5 py-4 text-[15px] leading-relaxed focus:outline-none disabled:opacity-60"
              />

              {/* Footer Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 border-t border-[var(--br-border)] bg-[var(--br-surface-sunken)]/60">
                <span className="text-[11px] text-[var(--br-muted)]">
                  Saved locally in your browser. Clearing browser data removes local work.
                </span>
                <span
                  className={cn(
                    "font-mono text-[11px] tabular-nums",
                    nearLimit ? "text-[#F45127] font-semibold" : "text-[var(--br-muted)]"
                  )}
                >
                  {charCount.toLocaleString()} / {MAX_REQUEST_CHARS.toLocaleString()}
                </span>
              </div>
            </div>

            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[var(--br-accent-soft)] border border-[var(--br-accent-border)] text-[var(--br-ink)] text-sm"
              >
                <AlertCircle className="w-4 h-4 text-[#F45127] shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Example Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-[var(--br-muted)] mr-1">
                <Sparkles className="w-3.5 h-3.5 text-[#F45127]" />
                Samples:
              </span>
              {SAMPLE_REQUESTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isAnalysing}
                  onClick={() => {
                    onChangeRequestText(sample.text);
                    onChangeCategoryMode("auto");
                    editorRef.current?.focus();
                  }}
                  className="px-3 py-1.5 rounded-full bg-[var(--br-surface-elevated)] hover:bg-[var(--br-surface-hover)] border border-[var(--br-border)] hover:border-[var(--br-border-strong)] text-xs font-medium text-[var(--br-ink-secondary)] hover:text-[var(--br-ink)] transition-colors cursor-pointer disabled:opacity-50"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Category & Primary CTA */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            <div className="rounded-2xl br-surface-card p-5 space-y-5 flex-1">
              <div className="flex items-center justify-between gap-2 pb-3.5 border-b border-[var(--br-border)]">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#F45127]" />
                  <span className="text-sm font-semibold text-[var(--br-ink)]">
                    Project Category
                  </span>
                </div>
                <div className="inline-flex p-0.5 rounded-lg bg-[var(--br-surface-sunken)] border border-[var(--br-border)]">
                  <button
                    type="button"
                    onClick={() => onChangeCategoryMode("auto")}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
                      categoryMode === "auto"
                        ? "bg-[var(--br-surface-elevated)] text-[var(--br-ink)] shadow-sm"
                        : "text-[var(--br-muted)] hover:text-[var(--br-ink)]"
                    )}
                  >
                    Auto Detect
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeCategoryMode("manual")}
                    className={cn(
                      "px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
                      categoryMode === "manual"
                        ? "bg-[var(--br-surface-elevated)] text-[var(--br-ink)] shadow-sm"
                        : "text-[var(--br-muted)] hover:text-[var(--br-ink)]"
                    )}
                  >
                    Manual
                  </button>
                </div>
              </div>

              {categoryMode === "auto" ? (
                <div>
                  {requestText.trim().length < 10 ? (
                    <div className="rounded-xl p-5 bg-[var(--br-surface-sunken)] border border-dashed border-[var(--br-border-strong)] text-sm text-[var(--br-muted)] leading-relaxed">
                      Start pasting a client message and BriefReady will detect
                      the project category and explain the matching signals.
                    </div>
                  ) : autoDetect.ambiguous ? (
                    <div className="rounded-xl p-4 bg-[var(--br-peach-bg)] border border-[var(--br-peach-border)] space-y-3">
                      <div className="flex items-center gap-2 text-[var(--br-peach-ink)]">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span className="text-xs font-semibold uppercase tracking-[0.06em]">
                          Category Uncertain — Please Confirm
                        </span>
                      </div>
                      <p className="text-sm text-[var(--br-ink)] leading-snug">
                        {autoDetect.reason}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {autoDetect.suggestedCategory && (
                          <button
                            type="button"
                            onClick={() => {
                              onChangeManualCategory(autoDetect.suggestedCategory!);
                              onChangeCategoryMode("manual");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#F45127] text-white text-xs font-medium cursor-pointer hover:bg-[var(--br-accent-hover)] transition-colors"
                          >
                            Use {autoDetect.suggestedCategory}
                          </button>
                        )}
                        {autoDetect.runnerUp && (
                          <button
                            type="button"
                            onClick={() => {
                              onChangeManualCategory(autoDetect.runnerUp!);
                              onChangeCategoryMode("manual");
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[var(--br-surface-elevated)] text-[var(--br-ink)] border border-[var(--br-border-strong)] text-xs font-medium cursor-pointer hover:bg-[var(--br-surface-hover)] transition-colors"
                          >
                            Use {autoDetect.runnerUp}
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl p-4 bg-[var(--br-surface-elevated)] border border-[var(--br-border)] space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="label-meta text-[#F45127]">
                            Suggested · {autoDetect.confidence} confidence
                          </span>
                          <p className="font-display text-3xl leading-none text-[var(--br-ink)] mt-1.5">
                            {autoDetect.suggestedCategory}
                          </p>
                        </div>
                        <CheckCircle2 className="w-5 h-5 text-[#F45127] shrink-0" />
                      </div>
                      <p className="text-xs sm:text-sm text-[var(--br-ink-secondary)] leading-relaxed">
                        {autoDetect.reason}
                      </p>
                      {autoDetect.signals.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {autoDetect.signals.map((sig) => (
                            <span
                              key={sig}
                              className="px-2.5 py-0.5 rounded-full bg-[var(--br-surface-sunken)] border border-[var(--br-border)] font-mono text-[11px] text-[var(--br-ink-secondary)]"
                            >
                              {sig}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="pt-2 border-t border-[var(--br-border)]">
                        <button
                          type="button"
                          onClick={() => {
                            if (autoDetect.suggestedCategory) {
                              onChangeManualCategory(autoDetect.suggestedCategory);
                            }
                            onChangeCategoryMode("manual");
                          }}
                          className="text-xs font-medium text-[var(--br-muted)] hover:text-[var(--br-ink)] underline cursor-pointer"
                        >
                          Change category
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
                  {CATEGORY_CONFIGS.map((cat) => {
                    const active = manualCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => onChangeManualCategory(cat.id)}
                        className={cn(
                          "text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer",
                          active
                            ? "bg-[var(--br-accent-soft)] text-[var(--br-ink)] border-[#F45127]"
                            : "bg-[var(--br-surface-elevated)] text-[var(--br-ink-secondary)] border-[var(--br-border)] hover:border-[var(--br-border-strong)] hover:text-[var(--br-ink)]"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium leading-tight">
                            {cat.id}
                          </span>
                          {active && (
                            <span className="w-2 h-2 rounded-full bg-[#F45127] shrink-0" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="text-xs text-[var(--br-muted)] leading-relaxed">
                Category checklists guide analysis—they never force irrelevant
                features like CMS, SEO, payments, or authentication.
              </p>
            </div>

            {/* Primary CTA */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onAnalyse}
                disabled={isAnalysing}
                className="w-full inline-flex items-center justify-center gap-2.5 bg-[#F45127] hover:bg-[var(--br-accent-hover)] disabled:opacity-60 text-white font-semibold text-base px-6 py-4 rounded-xl shadow-xl shadow-[#F45127]/25 transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:cursor-not-allowed br-focus"
              >
                {isAnalysing ? (
                  <>
                    <span className="w-2.5 h-2.5 rounded-full bg-white animate-br-pulse-dot" />
                    Analysing Request...
                  </>
                ) : (
                  <>
                    Analyse My Project
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
              <p className="text-center text-[11px] text-[var(--br-muted)]">
                {useDemoMode || !liveAvailable
                  ? "Running transparent local Demo Preview engine"
                  : `Secured server-side call via ${
                      apiStatus?.provider === "gemini" ? "Gemini" : "OpenAI"
                    } · Quotes verified programmatically`}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
