"use client";

import React from "react";
import { Check, AlertTriangle, RotateCcw, Sparkles } from "lucide-react";

export const ANALYSIS_STAGES = [
  { num: "01", label: "Reading original request..." },
  { num: "02", label: "Identifying project requirements..." },
  { num: "03", label: "Checking ambiguous statements..." },
  { num: "04", label: "Detecting missing decisions..." },
  { num: "05", label: "Verifying evidence references..." },
  { num: "06", label: "Preparing your project brief..." },
];

interface AnalysisProgressProps {
  activeStageIndex: number;
  error: string | null;
  errorCode?: string | null;
  isLiveRequest: boolean;
  onRetry: () => void;
  onUseDemo: () => void;
  onCancel: () => void;
}

export function AnalysisProgress({
  activeStageIndex,
  error,
  errorCode,
  isLiveRequest,
  onRetry,
  onUseDemo,
  onCancel,
}: AnalysisProgressProps) {
  if (error) {
    return (
      <section className="border-b border-[var(--br-border)] bg-[var(--br-bg)] py-12">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border border-[var(--br-border-strong)] bg-[var(--br-surface)] overflow-hidden">
            <div className="bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] px-6 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[var(--br-accent)]" />
                <span className="label-meta text-[var(--br-accent)]">
                  Analysis Interrupted {errorCode ? `· ${errorCode}` : ""}
                </span>
              </div>
              <button
                type="button"
                onClick={onCancel}
                className="text-xs font-medium text-[var(--br-dark-muted)] hover:text-white cursor-pointer"
              >
                Back to editor
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-5">
              <h3 className="font-display text-2xl sm:text-3xl leading-tight text-[var(--br-ink)]">
                We couldn&apos;t complete the analysis.
              </h3>
              <p className="text-[var(--br-ink-2)] text-[15px] leading-relaxed max-w-2xl">
                {error}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-white font-semibold text-sm px-5 py-3 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry Analysis
                </button>
                <button
                  type="button"
                  onClick={onUseDemo}
                  className="inline-flex items-center gap-2 bg-[var(--br-peach)] text-[var(--br-peach-ink)] border border-[var(--br-peach-border)] font-semibold text-sm px-5 py-3 cursor-pointer transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  Run Clearly Labelled Demo Mode
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-live="polite"
      aria-busy="true"
      className="border-b border-[var(--br-dark-border)] bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] py-12 lg:py-16"
    >
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="label-meta text-[var(--br-accent)]">
                {isLiveRequest
                  ? "Processing · Live AI Verification Pipeline"
                  : "Processing · Local Demo Engine"}
              </span>
              <h3 className="font-display text-3xl sm:text-4xl leading-tight mt-2">
                Analysing your request.
              </h3>
            </div>

            <div className="w-full h-1.5 bg-[var(--br-dark-border)] overflow-hidden relative">
              <div className="h-full w-1/3 bg-[var(--br-accent)] animate-br-scan" />
            </div>

            <div className="space-y-2.5">
              {ANALYSIS_STAGES.map((stage, idx) => {
                const done = idx < activeStageIndex;
                const active = idx === activeStageIndex;
                return (
                  <div
                    key={stage.num}
                    className={`flex items-center gap-3.5 px-4 py-3 border transition-colors ${
                      active
                        ? "border-[var(--br-accent)] bg-[var(--br-dark-surface)] text-white"
                        : done
                          ? "border-[var(--br-dark-border)] bg-[var(--br-dark-surface)]/60 text-[var(--br-dark-muted)]"
                          : "border-transparent text-[#6E6962]"
                    }`}
                  >
                    <span className="text-xs font-bold tabular-nums w-6 shrink-0 text-[var(--br-accent)]">
                      {done ? <Check className="w-4 h-4" /> : stage.num}
                    </span>
                    <span className="text-sm font-medium flex-1">
                      {stage.label}
                    </span>
                    {active && (
                      <span className="w-2 h-2 rounded-full bg-[var(--br-accent)] animate-br-pulse-dot" />
                    )}
                    {done && (
                      <span className="text-[11px] font-medium text-[var(--br-dark-muted)]">
                        Done
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <span className="label-meta text-[var(--br-dark-muted)]">
              Preparing Structured Review
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {["Confirmed", "Unclear", "Missing"].map((lbl) => (
                <div
                  key={lbl}
                  className="p-3 border border-[var(--br-dark-border)] bg-[var(--br-dark-surface)] space-y-2"
                >
                  <span className="text-[11px] font-medium text-[var(--br-dark-muted)]">
                    {lbl}
                  </span>
                  <div className="h-7 w-10 bg-[var(--br-dark-border)] animate-pulse" />
                </div>
              ))}
            </div>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="p-4 border border-[var(--br-dark-border)] bg-[var(--br-dark-surface)] space-y-2.5"
              >
                <div className="flex justify-between">
                  <div className="h-3 w-24 bg-[var(--br-dark-border)] animate-pulse" />
                  <div className="h-3 w-14 bg-[var(--br-dark-border)] animate-pulse" />
                </div>
                <div className="h-4 w-3/4 bg-[#35332E] animate-pulse" />
                <div className="h-3 w-full bg-[var(--br-dark-border)] animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
