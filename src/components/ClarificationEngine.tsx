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
      {/* Main Questions */}
      <div className="lg:col-span-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="label-meta text-[#F45127]">
              Interactive Clarification Engine
            </span>
            <h3 className="font-display text-4xl sm:text-5xl leading-[0.9] text-[var(--br-ink)] mt-1">
              Resolve Open Questions
            </h3>
            <p className="text-sm text-[var(--br-muted)] mt-1.5">
              Original requests and previously confirmed requirements are always preserved.
            </p>
          </div>
          <button
            type="button"
            onClick={onRegenerateBrief}
            className="inline-flex items-center justify-center gap-2 bg-[#F45127] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-md shadow-[#F45127]/20 transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Regenerate Brief
          </button>
        </div>

        <div className="rounded-xl bg-[var(--br-surface-elevated)] border border-[var(--br-border)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-[#F45127]" />
            <span className="text-sm font-medium text-[var(--br-ink)]">
              {resolvedCount} of {items.length} question
              {items.length === 1 ? "" : "s"} resolved or answered
            </span>
          </div>
          <span className="font-mono text-[11px] text-[var(--br-muted)]">
            Source: Client Clarification
          </span>
        </div>

        {items.length === 0 ? (
          <div className="p-8 rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-[#F45127] mx-auto" />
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
                    "rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] overflow-hidden transition-shadow",
                    isHighlighted && "ring-2 ring-[#F45127]"
                  )}
                >
                  <div className="px-5 py-3 bg-[var(--br-surface-sunken)] border-b border-[var(--br-border)] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#F45127]">
                        Q{String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold",
                          finding.status === "CONFIRMED" &&
                            "bg-[var(--br-accent-soft)] text-[#F45127]",
                          finding.status === "UNCLEAR" &&
                            "bg-[var(--br-peach-bg)] text-[var(--br-peach-ink)]",
                          finding.status === "MISSING" &&
                            "bg-[var(--br-surface-hover)] text-[var(--br-ink-secondary)]"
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

                  <div className="p-5 space-y-3.5">
                    <p className="text-[15px] font-medium text-[var(--br-ink)] leading-snug">
                      &ldquo;
                      {finding.suggestedQuestion ||
                        `How would you like to define ${finding.title}?`}
                      &rdquo;
                    </p>

                    {finding.originalStatus !== finding.status && (
                      <p className="font-mono text-[11px] text-[var(--br-peach-ink)] bg-[var(--br-peach-bg)] border border-[var(--br-peach-border)] px-2.5 py-1 rounded-lg inline-block">
                        {finding.originalStatus} → {finding.status} · {finding.sourceType}
                      </p>
                    )}

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`answer-${finding.id}`}
                        className="label-meta text-[var(--br-muted)] block"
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
                        className="w-full rounded-xl bg-[var(--br-surface-sunken)] border border-[var(--br-border)] focus:border-[#F45127] px-3.5 py-2.5 text-sm text-[var(--br-ink)] placeholder:text-[var(--br-muted)]/70 focus:outline-none focus:ring-1 focus:ring-[#F45127]/40"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`status-${finding.id}`}
                          className="text-xs text-[var(--br-muted)]"
                        >
                          Status:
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
                          className="rounded-lg bg-[var(--br-surface-sunken)] border border-[var(--br-border-strong)] px-3 py-1.5 font-mono text-[11px] text-[var(--br-ink)] focus:outline-none focus:border-[#F45127]"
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
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--br-ink)] hover:bg-[#F45127] hover:text-white disabled:opacity-40 text-[var(--br-bg)] text-xs font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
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

      {/* Activity History */}
      <aside className="lg:col-span-4 rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] overflow-hidden lg:sticky lg:top-20">
        <div className="px-5 py-4 border-b border-[var(--br-border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-[#F45127]" />
            <span className="text-sm font-semibold text-[var(--br-ink)]">
              Activity History
            </span>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[var(--br-surface-sunken)] font-mono text-[10px] text-[var(--br-muted)]">
            {activityLog.length}
          </span>
        </div>
        <div className="p-5 max-h-[480px] overflow-y-auto space-y-4">
          {activityLog.length === 0 ? (
            <p className="text-sm text-[var(--br-muted)] leading-relaxed">
              Every saved client answer, reclassification, and brief regeneration
              is recorded here for full traceability.
            </p>
          ) : (
            activityLog.map((ev) => (
              <div
                key={ev.id}
                className="border-l-2 border-[#F45127] pl-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#F45127]">
                    {ev.sourceType}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--br-muted)]">
                    {formatRelativeTime(ev.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-[var(--br-ink)] font-medium leading-snug">
                  {ev.findingTitle}
                </p>
                <p className="text-xs text-[var(--br-muted)] leading-relaxed">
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
