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
      <section className="border-b border-[var(--br-border)] bg-[var(--br-bg)] py-14">
        <div className="max-w-[820px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl br-surface-card overflow-hidden">
            <div className="px-6 py-4 border-b border-[var(--br-border)] bg-[var(--br-accent-soft)] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[#F45127]">
                <AlertTriangle className="w-4 h-4" />
                <span className="label-meta font-semibold">
                  Analysis Interrupted {errorCode ? `· ${errorCode}` : ""}
                </span>
              </div>
              <button
                type="button"
                onClick={onCancel}
                className="text-xs font-medium text-[var(--br-ink-secondary)] hover:text-[var(--br-ink)] cursor-pointer"
              >
                Back to editor
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-5">
              <h3 className="font-display text-4xl leading-none text-[var(--br-ink)]">
                We couldn&apos;t complete the analysis.
              </h3>
              <p className="text-[var(--br-ink-secondary)] text-sm sm:text-[15px] leading-relaxed">
                {error}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-2 bg-[#F45127] hover:bg-[var(--br-accent-hover)] text-white font-semibold text-sm px-5 py-3 rounded-xl cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry Analysis
                </button>
                <button
                  type="button"
                  onClick={onUseDemo}
                  className="inline-flex items-center gap-2 bg-[var(--br-surface-elevated)] hover:bg-[var(--br-surface-hover)] text-[var(--br-ink)] border border-[var(--br-border-strong)] font-medium text-sm px-5 py-3 rounded-xl cursor-pointer transition-colors"
                >
                  <Sparkles className="w-4 h-4 text-[#F45127]" />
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
      className="border-b border-[var(--br-border)] bg-[var(--br-surface)] py-14 lg:py-20"
    >
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="label-meta text-[#F45127]">
                {isLiveRequest
                  ? "Processing · Live AI Verification Pipeline"
                  : "Processing · Local Demo Engine"}
              </span>
              <h3 className="font-display text-5xl leading-[0.9] text-[var(--br-ink)] mt-2">
                Analysing your request.
              </h3>
            </div>

            <div className="w-full h-1.5 rounded-full bg-[var(--br-surface-hover)] overflow-hidden">
              <div className="h-full w-1/3 rounded-full bg-[#F45127] animate-br-scan" />
            </div>

            <div className="space-y-2">
              {ANALYSIS_STAGES.map((stage, idx) => {
                const done = idx < activeStageIndex;
                const active = idx === activeStageIndex;
                return (
                  <div
                    key={stage.num}
                    className={`flex items-center gap-3.5 px-4 py-3 rounded-xl border transition-all ${
                      active
                        ? "border-[#F45127]/50 bg-[var(--br-accent-soft)] text-[var(--br-ink)]"
                        : done
                          ? "border-[var(--br-border)] bg-[var(--br-surface-elevated)] text-[var(--br-muted)]"
                          : "border-transparent text-[var(--br-muted)]/60"
                    }`}
                  >
                    <span className="font-mono text-xs w-6 shrink-0 font-semibold text-[#F45127]">
                      {done ? <Check className="w-4 h-4" /> : stage.num}
                    </span>
                    <span className="text-sm font-medium flex-1">
                      {stage.label}
                    </span>
                    {active && (
                      <span className="w-2 h-2 rounded-full bg-[#F45127] animate-br-pulse-dot" />
                    )}
                    {done && (
                      <span className="text-[11px] font-mono uppercase text-[var(--br-muted)]">
                        Done
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3.5">
            <span className="label-meta text-[var(--br-muted)]">
              Preparing Structured Dashboard
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {["CONFIRMED", "UNCLEAR", "MISSING"].map((lbl) => (
                <div
                  key={lbl}
                  className="p-3.5 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] space-y-2"
                >
                  <span className="font-mono text-[10px] text-[var(--br-muted)]">
                    {lbl}
                  </span>
                  <div className="h-7 w-10 rounded-md bg-[var(--br-surface-hover)] animate-pulse" />
                </div>
              ))}
            </div>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="p-4 rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] space-y-2.5"
              >
                <div className="flex justify-between">
                  <div className="h-3 w-20 rounded bg-[var(--br-surface-hover)] animate-pulse" />
                  <div className="h-3 w-12 rounded bg-[var(--br-surface-hover)] animate-pulse" />
                </div>
                <div className="h-4 w-3/4 rounded bg-[var(--br-border-strong)] animate-pulse" />
                <div className="h-3 w-full rounded bg-[var(--br-surface-hover)] animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
