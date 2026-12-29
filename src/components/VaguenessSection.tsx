"use client";

import React from "react";
import { Copy, MessageSquareWarning, ShieldCheck, ArrowRight } from "lucide-react";
import type { AnalysisResult } from "@/lib/types";
import { copyToClipboard } from "@/lib/utils";

interface VaguenessSectionProps {
  analysis: AnalysisResult;
  onNotify: (msg: string, tone?: "success" | "info" | "error") => void;
  onGoToClarify: () => void;
}

export function VaguenessSection({
  analysis,
  onNotify,
  onGoToClarify,
}: VaguenessSectionProps) {
  const missingDecisions = analysis.findings.filter(
    (f) => f.status === "MISSING"
  );

  const handleCopy = async (text: string) => {
    const ok = await copyToClipboard(text);
    onNotify(
      ok ? "Clarification question copied to clipboard." : "Could not copy text.",
      ok ? "success" : "error"
    );
  };

  return (
    <div className="space-y-9">
      {/* Vague Expressions */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="label-meta text-[#F45127]">
              Vagueness Detection
            </span>
            <h3 className="font-display text-4xl leading-none text-[var(--br-ink)] mt-1">
              Ambiguous Expressions Detected
            </h3>
            <p className="text-sm text-[var(--br-muted)] mt-1">
              Subjective words that cannot be built, estimated, or tested until
              translated into concrete criteria.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToClarify}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg bg-[var(--br-surface-elevated)] hover:bg-[#F45127] hover:text-white border border-[var(--br-border-strong)] hover:border-[#F45127] text-[var(--br-ink)] transition-colors cursor-pointer"
          >
            Go to Step 03: Clarify Questions
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {analysis.vaguenessItems.length === 0 ? (
          <div className="p-6 rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] text-sm text-[var(--br-muted)]">
            No high-risk subjective terms were flagged verbatim in this request.
            Review missing decisions below to confirm nothing essential was omitted.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {analysis.vaguenessItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] overflow-hidden flex flex-col justify-between"
              >
                <div className="bg-[var(--br-peach-bg)] border-b border-[var(--br-peach-border)] px-4 py-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageSquareWarning className="w-4 h-4 text-[var(--br-peach-ink)] shrink-0" />
                    <span className="font-mono text-sm font-semibold text-[var(--br-ink)] truncate">
                      &ldquo;{item.phrase}&rdquo;
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {item.verifiedInSource && (
                      <ShieldCheck
                        className="w-3.5 h-3.5 text-[var(--br-peach-ink)]"
                        aria-label="Verified verbatim in source"
                      />
                    )}
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[var(--br-surface)] border border-[var(--br-border)] text-[var(--br-ink)]">
                      {item.priority}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-3.5 flex-1">
                  <div>
                    <span className="label-meta text-[var(--br-muted)]">
                      Why it is ambiguous
                    </span>
                    <p className="text-sm text-[var(--br-ink)] mt-1 leading-relaxed">
                      {item.whyAmbiguous}
                    </p>
                  </div>
                  <div>
                    <span className="label-meta text-[var(--br-muted)]">
                      What needs clarification
                    </span>
                    <p className="text-sm text-[var(--br-ink-secondary)] mt-1 leading-relaxed">
                      {item.needsClarification}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[var(--br-surface-sunken)] border-l-3 border-[#F45127] p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#F45127] font-semibold">
                      Suggested question for client
                    </span>
                    <p className="text-sm font-medium text-[var(--br-ink)] mt-1">
                      &ldquo;{item.suggestedQuestion}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3 border-t border-[var(--br-border)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {item.impactAreas.map((area) => (
                      <span
                        key={area}
                        className="px-2.5 py-0.5 rounded-full bg-[var(--br-surface-sunken)] border border-[var(--br-border)] font-mono text-[10px] text-[var(--br-ink-secondary)]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.suggestedQuestion)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--br-ink-secondary)] hover:text-[#F45127] transition-colors cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy question
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Omissions / Missing Decisions */}
      <div className="space-y-4 pt-6 border-t border-[var(--br-border)]">
        <div>
          <span className="label-meta text-[#F45127]">Omission Detection</span>
          <h3 className="font-display text-4xl leading-none text-[var(--br-ink)] mt-1">
            Prioritised Missing Decisions
          </h3>
          <p className="text-sm text-[var(--br-muted)] mt-1">
            Important decisions guided by the {analysis.category} checklist — not
            forced features.
          </p>
        </div>

        {missingDecisions.length === 0 ? (
          <div className="p-6 rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] text-sm text-[var(--br-muted)]">
            All identified category decisions have been resolved or recorded.
          </div>
        ) : (
          <div className="space-y-3">
            {missingDecisions.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] p-5 flex flex-col lg:flex-row lg:items-center gap-4 justify-between"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--br-surface-hover)] text-[var(--br-ink)] font-mono text-[10px] font-semibold">
                      MISSING · {item.priority}
                    </span>
                    <span className="text-xs text-[var(--br-muted)]">
                      {item.requirementType}
                    </span>
                    {item.impactAreas.map((a) => (
                      <span
                        key={a}
                        className="px-2 py-0.5 rounded-full bg-[var(--br-surface-sunken)] border border-[var(--br-border)] font-mono text-[10px] text-[var(--br-ink-secondary)]"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                  <h4 className="font-semibold text-[var(--br-ink)] text-base">
                    {item.title}
                  </h4>
                  <p className="text-sm text-[var(--br-ink-secondary)]">
                    {item.explanation}
                  </p>
                  {item.suggestedQuestion && (
                    <p className="text-sm font-medium text-[var(--br-ink)] pt-0.5">
                      Ask: &ldquo;{item.suggestedQuestion}&rdquo;
                    </p>
                  )}
                </div>
                {item.suggestedQuestion && (
                  <button
                    type="button"
                    onClick={() => handleCopy(item.suggestedQuestion!)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--br-border-strong)] bg-[var(--br-surface)] hover:bg-[#F45127] hover:text-white hover:border-[#F45127] text-xs font-medium text-[var(--br-ink)] transition-colors cursor-pointer shrink-0 self-start lg:self-center"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
