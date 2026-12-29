"use client";

import React, { useEffect } from "react";
import {
  X,
  CheckCircle2,
  HelpCircle,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  MessageSquare,
} from "lucide-react";
import { splitTextByRange } from "@/lib/evidence";
import type { Finding } from "@/lib/types";
import { cn } from "@/lib/utils";

interface EvidenceInspectorProps {
  finding: Finding | null;
  originalRequest: string;
  onClose: () => void;
  onJumpToClarify: (findingId: string) => void;
}

export function EvidenceInspector({
  finding,
  originalRequest,
  onClose,
  onJumpToClarify,
}: EvidenceInspectorProps) {
  useEffect(() => {
    if (!finding) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finding, onClose]);

  if (!finding) return null;

  const segments =
    finding.evidenceVerification === "verified" && finding.matchRange
      ? splitTextByRange(originalRequest, finding.matchRange)
      : [{ text: originalRequest, highlighted: false }];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="evidence-inspector-title"
      className="fixed inset-0 z-[75] flex justify-end bg-black/65 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl h-full bg-[var(--br-surface)] border-l border-[var(--br-border-strong)] flex flex-col animate-br-slide-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 flex items-start justify-between gap-4 border-b border-[var(--br-border)] bg-[var(--br-surface-elevated)]">
          <div className="space-y-1">
            <span className="label-meta text-[#F45127]">
              Evidence Inspector · {finding.requirementType}
            </span>
            <h3
              id="evidence-inspector-title"
              className="font-display text-3xl sm:text-4xl leading-[0.95] text-[var(--br-ink)]"
            >
              {finding.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close evidence inspector"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[var(--br-muted)] hover:text-[var(--br-ink)] hover:bg-[var(--br-surface-hover)] border border-[var(--br-border)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-mono text-[11px] font-semibold",
                finding.status === "CONFIRMED" &&
                  "bg-[var(--br-accent-soft)] text-[#F45127] border border-[var(--br-accent-border)]",
                finding.status === "UNCLEAR" &&
                  "bg-[var(--br-peach-bg)] text-[var(--br-peach-ink)] border border-[var(--br-peach-border)]",
                finding.status === "MISSING" &&
                  "bg-[var(--br-surface-hover)] text-[var(--br-ink-secondary)] border border-[var(--br-border)]"
              )}
            >
              {finding.status === "CONFIRMED" && (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              {finding.status === "UNCLEAR" && (
                <HelpCircle className="w-3.5 h-3.5" />
              )}
              {finding.status === "MISSING" && (
                <AlertTriangle className="w-3.5 h-3.5" />
              )}
              {finding.status}
            </span>
            <span className="px-2.5 py-1 rounded-full border border-[var(--br-border)] bg-[var(--br-surface-elevated)] font-mono text-[11px] text-[var(--br-ink-secondary)]">
              Priority: {finding.priority}
            </span>
            <span className="px-2.5 py-1 rounded-full border border-[var(--br-border)] bg-[var(--br-surface-elevated)] font-mono text-[11px] text-[var(--br-muted)]">
              {finding.sourceType}
            </span>
          </div>

          <div className="space-y-1.5">
            <span className="label-meta text-[var(--br-muted)]">Explanation</span>
            <p className="text-[var(--br-ink)] text-[15px] leading-relaxed">
              {finding.explanation}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="label-meta text-[var(--br-ink-secondary)]">
                Evidence Verification
              </span>
              {finding.evidenceVerification === "verified" && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#F45127] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Exact Match Verified
                </span>
              )}
              {finding.evidenceVerification === "unverified" && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--br-peach-ink)] font-semibold">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Unverified
                </span>
              )}
              {finding.evidenceVerification === "not_applicable" && (
                <span className="font-mono text-[11px] text-[var(--br-muted)]">
                  No Source Reference
                </span>
              )}
            </div>

            {finding.evidenceVerification === "verified" &&
            finding.verifiedQuote ? (
              <blockquote className="rounded-lg border-l-3 border-[#F45127] pl-3.5 py-2 pr-3 text-sm font-medium text-[var(--br-ink)] bg-[var(--br-surface-sunken)]">
                &ldquo;{finding.verifiedQuote}&rdquo;
              </blockquote>
            ) : finding.evidenceVerification === "unverified" ? (
              <p className="text-sm text-[var(--br-peach-ink)] bg-[var(--br-peach-bg)] p-3 rounded-lg leading-relaxed">
                The proposed quote could not be matched verbatim against the
                original request. Under BriefReady&apos;s evidence rule, it is{" "}
                <strong>not</strong> displayed as verified evidence.
              </p>
            ) : (
              <p className="text-sm text-[var(--br-muted)] italic">
                Not specified in the original request.
              </p>
            )}
          </div>

          {finding.clarificationAnswer && (
            <div className="rounded-xl border border-[var(--br-peach-border)] bg-[var(--br-peach-bg)] p-4 space-y-1.5">
              <span className="label-meta text-[var(--br-peach-ink)] font-semibold">
                Recorded Client Clarification
              </span>
              <p className="text-sm text-[var(--br-ink)] leading-relaxed">
                &ldquo;{finding.clarificationAnswer}&rdquo;
              </p>
              {finding.originalStatus !== finding.status && (
                <p className="font-mono text-[11px] text-[var(--br-peach-ink)]">
                  Updated: {finding.originalStatus} → {finding.status}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <span className="label-meta text-[var(--br-muted)]">
              Why this classification was assigned
            </span>
            <p className="text-sm text-[var(--br-ink-secondary)] leading-relaxed bg-[var(--br-surface-sunken)] p-3.5 rounded-xl border border-[var(--br-border)]">
              {finding.whyClassified}
            </p>
          </div>

          <div className="space-y-2">
            <span className="label-meta text-[var(--br-muted)]">
              Source Context (Original Client Message)
            </span>
            <div className="rounded-xl bg-[var(--br-surface-sunken)] border border-[var(--br-border)] p-4 text-sm leading-relaxed text-[var(--br-ink-secondary)] whitespace-pre-wrap">
              {segments.map((seg, i) =>
                seg.highlighted ? (
                  <mark
                    key={i}
                    className={
                      finding.status === "CONFIRMED"
                        ? "br-mark-confirmed font-medium"
                        : "br-mark-unclear font-medium"
                    }
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )}
            </div>
          </div>

          {finding.impactAreas.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="label-meta text-[var(--br-muted)] mr-1">
                Impact:
              </span>
              {finding.impactAreas.map((area) => (
                <span
                  key={area}
                  className="px-2.5 py-0.5 rounded-full bg-[var(--br-surface-elevated)] border border-[var(--br-border)] font-mono text-[11px] text-[var(--br-ink-secondary)]"
                >
                  {area}
                </span>
              ))}
            </div>
          )}

          {finding.suggestedQuestion && finding.status !== "CONFIRMED" && (
            <div className="border-t border-[var(--br-border)] pt-5 space-y-3">
              <span className="label-meta text-[#F45127] font-semibold">
                Suggested Client Question
              </span>
              <p className="text-[15px] font-medium text-[var(--br-ink)]">
                &ldquo;{finding.suggestedQuestion}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJumpToClarify(finding.id);
                }}
                className="inline-flex items-center gap-2 bg-[#F45127] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Record Client Answer
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
