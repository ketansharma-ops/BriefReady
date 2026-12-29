"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  History,
  RefreshCw,
  Save,
  Copy,
  MessageSquare,
} from "lucide-react";
import type {
  AnalysisResult,
  ClarificationEvent,
  Finding,
  FindingStatus,
} from "@/lib/types";
import { cn, copyToClipboard, formatRelativeTime } from "@/lib/utils";

interface ClarificationEngineProps {
  analysis: AnalysisResult;
  activityLog: ClarificationEvent[];
  focusedFindingId?: string | null;
  onSaveClarification: (
    findingId: string,
    answer: string,
    newStatus: FindingStatus
  ) => void;
  onRegenerateBrief: () => void;
  onNotify: (msg: string, tone?: "success" | "info" | "error") => void;
}

export function ClarificationEngine({
  analysis,
  activityLog,
  focusedFindingId,
  onSaveClarification,
  onRegenerateBrief,
  onNotify,
}: ClarificationEngineProps) {
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [draftStatuses, setDraftStatuses] = useState<
    Record<string, FindingStatus>
  >({});

  const items = analysis.findings.filter(
    (f) =>
      f.originalStatus !== "CONFIRMED" ||
      f.status !== "CONFIRMED" ||
      Boolean(f.clarificationAnswer)
  );

  useEffect(() => {
    if (!focusedFindingId) return;
    const el = document.getElementById(`clarify-${focusedFindingId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [focusedFindingId]);

  const getAnswer = (f: Finding) =>
    draftAnswers[f.id] ?? f.clarificationAnswer ?? "";

  const resolvedCount = items.filter(
    (f) => Boolean(f.clarificationAnswer) || f.status === "CONFIRMED"
  ).length;

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[var(--br-border)]">
          <div>
            <span className="label-meta text-[var(--br-accent)]">
              Interactive Clarification Engine
            </span>
            <h3 className="font-display text-2xl sm:text-3xl leading-tight text-[var(--br-ink)] mt-1">
              Resolve Open Questions
            </h3>
            <p className="text-sm text-[var(--br-muted)] mt-1.5">
              Original requests and previously confirmed requirements are always preserved.
            </p>
          </div>
          <button
            type="button"
            onClick={onRegenerateBrief}
            className="inline-flex items-center justify-center gap-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold px-4 py-3 transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Regenerate Brief
          </button>
        </div>

        <div className="bg-[var(--br-card)] border border-[var(--br-border)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-[var(--br-accent)]" />
            <span className="text-sm font-medium text-[var(--br-ink)]">
              {resolvedCount} of {items.length} question
              {items.length === 1 ? "" : "s"} resolved or answered
            </span>
          </div>
          <span className="text-xs text-[var(--br-muted)]">
            Source: Client Clarification
          </span>
        </div>

        {items.length === 0 ? (
          <div className="p-8 border border-[var(--br-border)] bg-[var(--br-surface)] text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-[var(--br-accent)] mx-auto" />
            <p className="font-semibold text-[var(--br-ink)]">
              No open clarification questions remaining.
            </p>
            <p className="text-sm text-[var(--br-muted)]">
              Continue to Step 04 (Project Brief) to review and export.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((finding, idx) => {
              const isHighlighted = focusedFindingId === finding.id;
              const currentAnswer = getAnswer(finding);
              const selectedStatus = draftStatuses[finding.id] ?? "CONFIRMED";

              return (
                <div
                  key={finding.id}
                  id={`clarify-${finding.id}`}
                  className={cn(
                    "border border-[var(--br-border)] bg-[var(--br-surface)] transition-shadow",
                    isHighlighted && "ring-2 ring-[var(--br-accent)]"
                  )}
                >
                  <div className="px-4 sm:px-5 py-3 bg-[var(--br-card)] border-b border-[var(--br-border)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold tabular-nums text-[var(--br-accent)]">
                        Q{String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.04em]",
                          finding.status === "CONFIRMED" &&
                            "bg-[var(--br-accent-soft)] text-[var(--br-accent)]",
                          finding.status === "UNCLEAR" &&
                            "bg-[var(--br-peach)] text-[var(--br-peach-ink)] border border-[var(--br-peach-border)]",
                          finding.status === "MISSING" &&
                            "bg-[var(--br-missing-badge-bg)] text-[var(--br-missing-badge-ink)]"
                        )}
                      >
                        {finding.status}
                      </span>
                      <span className="font-semibold text-sm text-[var(--br-ink)]">
                        {finding.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const q =
                          finding.suggestedQuestion ||
                          `Could you clarify: ${finding.title}?`;
                        const ok = await copyToClipboard(q);
                        onNotify(
                          ok ? "Question copied." : "Copy failed.",
                          ok ? "success" : "error"
                        );
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--br-muted)] hover:text-[var(--br-ink)] cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy Q
                    </button>
                  </div>

                  <div className="p-4 sm:p-5 space-y-3.5">
                    <p className="text-[15px] font-medium text-[var(--br-ink)] leading-snug">
                      &ldquo;
                      {finding.suggestedQuestion ||
                        `How would you like to define ${finding.title}?`}
                      &rdquo;
                    </p>

                    {finding.originalStatus !== finding.status && (
                      <p className="text-xs font-medium text-[var(--br-peach-ink)] bg-[var(--br-peach)] border border-[var(--br-peach-border)] px-2.5 py-1 inline-block">
                        Reclassified: {finding.originalStatus} → {finding.status}
                      </p>
                    )}

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`answer-${finding.id}`}
                        className="text-xs font-medium text-[var(--br-muted)] block"
                      >
                        Client Clarification Answer
                      </label>
                      <textarea
                        id={`answer-${finding.id}`}
                        rows={2}
                        value={currentAnswer}
                        onChange={(e) =>
                          setDraftAnswers((prev) => ({
                            ...prev,
                            [finding.id]: e.target.value,
                          }))
                        }
                        placeholder="Paste or type the client's reply here..."
                        className="w-full bg-[var(--br-bg)] border border-[var(--br-border)] px-3.5 py-2.5 text-sm text-[var(--br-ink)] placeholder:text-[var(--br-muted)] focus:outline-none focus:border-[var(--br-accent)]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`status-${finding.id}`}
                          className="text-xs text-[var(--br-muted)]"
                        >
                          Update status:
                        </label>
                        <select
                          id={`status-${finding.id}`}
                          value={selectedStatus}
                          onChange={(e) =>
                            setDraftStatuses((prev) => ({
                              ...prev,
                              [finding.id]: e.target.value as FindingStatus,
                            }))
                          }
                          className="bg-[var(--br-bg)] border border-[var(--br-border-strong)] px-2.5 py-1.5 text-xs font-semibold text-[var(--br-ink)] focus:outline-none focus:border-[var(--br-accent)]"
                        >
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="UNCLEAR">UNCLEAR (Still TBC)</option>
                          <option value="MISSING">MISSING (Still TBC)</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        disabled={!currentAnswer.trim()}
                        onClick={() => {
                          onSaveClarification(
                            finding.id,
                            currentAnswer.trim(),
                            selectedStatus
                          );
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--br-dark-band)] hover:bg-[var(--br-accent)] disabled:opacity-40 text-[var(--br-dark-ink)] text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Answer
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <aside className="lg:col-span-4 border border-[var(--br-dark-border)] bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] lg:sticky lg:top-20">
        <div className="px-5 py-4 border-b border-[var(--br-dark-border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[var(--br-accent)]" />
            <span className="text-xs font-semibold uppercase tracking-[0.06em]">
              Activity History
            </span>
          </div>
          <span className="text-xs text-[var(--br-dark-muted)]">
            {activityLog.length} events
          </span>
        </div>
        <div className="p-5 max-h-[480px] overflow-y-auto space-y-4">
          {activityLog.length === 0 ? (
            <p className="text-sm text-[var(--br-dark-muted)] leading-relaxed">
              Every saved client answer, reclassification, and brief regeneration
              will be recorded here for traceability.
            </p>
          ) : (
            activityLog.map((ev) => (
              <div
                key={ev.id}
                className="border-l-2 border-[var(--br-accent)] pl-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--br-accent)]">
                    {ev.sourceType}
                  </span>
                  <span className="text-[11px] text-[var(--br-dark-muted)]">
                    {formatRelativeTime(ev.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-[var(--br-dark-ink)] font-medium leading-snug">
                  {ev.findingTitle}
                </p>
                <p className="text-xs text-[var(--br-dark-muted)] leading-relaxed">
                  {ev.summary}
                </p>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}
