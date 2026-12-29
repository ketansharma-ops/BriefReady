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
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="label-meta text-[var(--br-accent)]">
              Vagueness Detection
            </span>
            <h3 className="font-display text-2xl sm:text-3xl leading-tight text-[var(--br-ink)] mt-1">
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
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 bg-[var(--br-dark-band)] hover:bg-[var(--br-accent)] text-[var(--br-dark-ink)] transition-colors cursor-pointer"
          >
            Go to Step 03: Clarify Questions
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {analysis.vaguenessItems.length === 0 ? (
          <div className="p-6 border border-[var(--br-border)] bg-[var(--br-surface)] text-sm text-[var(--br-muted)]">
            No high-risk subjective terms were flagged verbatim in this request.
            Review missing decisions below to confirm nothing essential was omitted.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {analysis.vaguenessItems.map((item) => (
              <div
                key={item.id}
                className="border border-[var(--br-border)] bg-[var(--br-surface)] flex flex-col justify-between"
              >
                <div className="bg-[var(--br-peach)] border-b border-[var(--br-peach-border)] px-4 py-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MessageSquareWarning className="w-4 h-4 text-[var(--br-peach-ink)] shrink-0" />
                    <span className="text-sm font-semibold text-[var(--br-ink)]">
                      &ldquo;{item.phrase}&rdquo;
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {item.verifiedInSource && (
                      <ShieldCheck
                        className="w-3.5 h-3.5 text-[var(--br-peach-ink)]"
                        aria-label="Verified verbatim in source"
                      />
                    )}
                    <span className="text-[11px] font-semibold px-2 py-0.5 bg-[var(--br-surface)] border border-[var(--br-border)] text-[var(--br-ink)]">
                      {item.priority}
                    </span>
                  </div>
                </div>

                <div className="p-4 space-y-3 flex-1">
                  <div>
                    <span className="label-meta text-[var(--br-muted)]">
                      Why it is ambiguous
                    </span>
                    <p className="text-sm text-[var(--br-ink)] mt-0.5 leading-relaxed">
                      {item.whyAmbiguous}
                    </p>
                  </div>
                  <div>
                    <span className="label-meta text-[var(--br-muted)]">
                      What needs clarification
                    </span>
                    <p className="text-sm text-[var(--br-ink-2)] mt-0.5 leading-relaxed">
                      {item.needsClarification}
                    </p>
                  </div>
                  <div className="bg-[var(--br-card)] border-l-[3px] border-[var(--br-accent)] p-3">
                    <span className="label-meta text-[var(--br-accent)]">
                      Suggested question
                    </span>
                    <p className="text-sm font-medium text-[var(--br-ink)] mt-1">
                      &ldquo;{item.suggestedQuestion}&rdquo;
                    </p>
                  </div>
                </div>

                <div className="px-4 py-2.5 border-t border-[var(--br-border)] bg-[var(--br-bg)] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {item.impactAreas.map((area) => (
                      <span
                        key={area}
                        className="px-2 py-0.5 bg-[var(--br-surface)] border border-[var(--br-border)] text-xs font-medium text-[var(--br-ink-2)]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.suggestedQuestion)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--br-ink)] hover:text-[var(--br-accent)] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4 pt-4 border-t border-[var(--br-border)]">
        <div>
          <span className="label-meta text-[var(--br-accent)]">
            Omission Detection
          </span>
          <h3 className="font-display text-2xl sm:text-3xl leading-tight text-[var(--br-ink)] mt-1">
            Prioritised Missing Decisions
          </h3>
          <p className="text-sm text-[var(--br-muted)] mt-1">
            Important decisions guided by the {analysis.category} checklist — not
            forced features.
          </p>
        </div>

        {missingDecisions.length === 0 ? (
          <div className="p-6 border border-[var(--br-border)] bg-[var(--br-surface)] text-sm text-[var(--br-muted)]">
            All identified category decisions have been resolved or recorded.
          </div>
        ) : (
          <div className="divide-y divide-[var(--br-border)] border border-[var(--br-border)] bg-[var(--br-surface)]">
            {missingDecisions.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center gap-4 justify-between"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 bg-[var(--br-missing-badge-bg)] text-[var(--br-missing-badge-ink)] text-[11px] font-semibold">
                      MISSING · {item.priority}
                    </span>
                    <span className="text-xs text-[var(--br-muted)]">
                      {item.requirementType}
                    </span>
                    {item.impactAreas.map((a) => (
                      <span
                        key={a}
                        className="px-2 py-0.5 bg-[var(--br-card)] text-xs text-[var(--br-ink-2)]"
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                  <h4 className="font-semibold text-[var(--br-ink)] text-base">
                    {item.title}
                  </h4>
                  <p className="text-sm text-[var(--br-ink-2)]">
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
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 border border-[var(--br-border-strong)] bg-[var(--br-card)] hover:bg-[var(--br-dark-band)] hover:text-[var(--br-dark-ink)] text-xs font-semibold text-[var(--br-ink)] transition-colors cursor-pointer shrink-0 self-start lg:self-center"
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
