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
      className="fixed inset-0 z-[75] flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl h-full bg-[var(--br-bg)] border-l border-[var(--br-border-strong)] flex flex-col animate-br-slide-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] px-6 py-5 flex items-start justify-between gap-4 border-b-2 border-[var(--br-accent)]">
          <div className="space-y-1.5">
            <span className="label-meta text-[var(--br-accent)]">
              Evidence Inspector · {finding.requirementType}
            </span>
            <h3
              id="evidence-inspector-title"
              className="font-display text-2xl sm:text-3xl leading-tight text-white"
            >
              {finding.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close evidence inspector"
            className="p-1.5 text-[var(--br-dark-muted)] hover:text-white border border-[var(--br-dark-border)] hover:border-[var(--br-accent)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.04em]",
                finding.status === "CONFIRMED" &&
                  "bg-[var(--br-accent)] text-white",
                finding.status === "UNCLEAR" &&
                  "bg-[var(--br-peach)] text-[var(--br-peach-ink)] border border-[var(--br-peach-border)]",
                finding.status === "MISSING" &&
                  "bg-[var(--br-missing-badge-bg)] text-[var(--br-missing-badge-ink)]"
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
            <span className="px-2.5 py-1 text-xs font-medium border border-[var(--br-border)] bg-[var(--br-surface)] text-[var(--br-ink)]">
              Priority: {finding.priority}
            </span>
            <span className="px-2.5 py-1 text-xs font-medium border border-[var(--br-border)] bg-[var(--br-card)] text-[var(--br-ink-2)]">
              Source: {finding.sourceType}
            </span>
          </div>

          <div className="space-y-1.5">
            <span className="label-meta text-[var(--br-muted)]">Explanation</span>
            <p className="text-[var(--br-ink)] text-[15px] leading-relaxed">
              {finding.explanation}
            </p>
          </div>

          <div className="border border-[var(--br-border)] bg-[var(--br-surface)] p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="label-meta text-[var(--br-ink)]">
                Evidence Verification
              </span>
              {finding.evidenceVerification === "verified" && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--br-accent)]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Exact Match Verified
                </span>
              )}
              {finding.evidenceVerification === "unverified" && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--br-peach-ink)]">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Unverified
                </span>
              )}
              {finding.evidenceVerification === "not_applicable" && (
                <span className="text-xs text-[var(--br-muted)]">
                  No Source Reference
                </span>
              )}
            </div>

            {finding.evidenceVerification === "verified" &&
            finding.verifiedQuote ? (
              <blockquote className="border-l-[3px] border-[var(--br-accent)] pl-3.5 py-1.5 text-[15px] font-medium text-[var(--br-ink)] bg-[var(--br-bg)]">
                &ldquo;{finding.verifiedQuote}&rdquo;
              </blockquote>
            ) : finding.evidenceVerification === "unverified" ? (
              <p className="text-sm text-[var(--br-peach-ink)] bg-[var(--br-peach)] p-3 leading-relaxed">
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
            <div className="border border-[var(--br-peach-border)] bg-[var(--br-peach)] p-4 space-y-2">
              <span className="label-meta text-[var(--br-peach-ink)]">
                Recorded Client Clarification
              </span>
              <p className="text-[15px] text-[var(--br-ink)] leading-relaxed">
                &ldquo;{finding.clarificationAnswer}&rdquo;
              </p>
              {finding.originalStatus !== finding.status && (
                <p className="text-xs font-medium text-[var(--br-peach-ink)]">
                  Status updated: {finding.originalStatus} → {finding.status}
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <span className="label-meta text-[var(--br-muted)]">
              Why this classification was assigned
            </span>
            <p className="text-sm text-[var(--br-ink-2)] leading-relaxed bg-[var(--br-card)] p-3.5 border border-[var(--br-border)]">
              {finding.whyClassified}
            </p>
          </div>

          <div className="space-y-2">
            <span className="label-meta text-[var(--br-muted)]">
              Source Context (Original Client Message)
            </span>
            <div className="bg-[var(--br-surface)] border border-[var(--br-border)] p-4 text-sm leading-relaxed text-[var(--br-ink-2)] whitespace-pre-wrap">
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
                  className="px-2.5 py-0.5 bg-[var(--br-card)] border border-[var(--br-border)] text-xs font-medium text-[var(--br-ink)]"
                >
                  {area}
                </span>
              ))}
            </div>
          )}

          {finding.suggestedQuestion && finding.status !== "CONFIRMED" && (
            <div className="border-t border-[var(--br-border)] pt-5 space-y-2.5">
              <span className="label-meta text-[var(--br-accent)]">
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
                className="inline-flex items-center gap-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold px-4 py-2.5 transition-colors cursor-pointer"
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
