"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  History,
  RefreshCw,
  Save,
  Copy,
  MessageSquare,
  Wand2,
  Link2,
  Download,
  ExternalLink,
  Loader2,
  Check,
} from "lucide-react";
import {
  buildShareableQaPayload,
  decodeClientAnswers,
  encodeShareableQa,
} from "@/lib/qa-share";
import type {
  AnalysisResult,
  ClarificationEvent,
  Finding,
  FindingStatus,
  MatchedReplyItem,
} from "@/lib/types";
import { cn, copyToClipboard, formatRelativeTime } from "@/lib/utils";

interface ClarificationEngineProps {
  analysis: AnalysisResult;
  activityLog: ClarificationEvent[];
  studioName?: string;
  focusedFindingId?: string | null;
  onSaveClarification: (
    findingId: string,
    answer: string,
    newStatus: FindingStatus
  ) => void;
  onBulkApplyClarifications?: (
    updates: Array<{ findingId: string; answer: string; status: FindingStatus }>
  ) => void;
  onRegenerateBrief: () => void;
  onNotify: (msg: string, tone?: "success" | "info" | "error") => void;
}

export function ClarificationEngine({
  analysis,
  activityLog,
  studioName,
  focusedFindingId,
  onSaveClarification,
  onBulkApplyClarifications,
  onRegenerateBrief,
  onNotify,
}: ClarificationEngineProps) {
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [draftStatuses, setDraftStatuses] = useState<
    Record<string, FindingStatus>
  >({});

  // Feature #2: Reply Auto-Matcher state
  const [showMatcher, setShowMatcher] = useState(false);
  const [rawReplyText, setRawReplyText] = useState("");
  const [matching, setMatching] = useState(false);
  const [matchedInfo, setMatchedInfo] = useState<{
    count: number;
    mode: string;
    note?: string;
  } | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  // Feature #3: Shareable Q&A link & import code state
  const [showShare, setShowShare] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [importCode, setImportCode] = useState("");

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

  const openItems = items.filter((f) => f.status !== "CONFIRMED");

  const handleAutoMatch = async () => {
    const trimmed = rawReplyText.trim();
    if (trimmed.length < 5) {
      onNotify("Paste the client's reply message first.", "error");
      return;
    }
    if (items.length === 0) return;

    setMatching(true);
    setMatchedInfo(null);
    try {
      const res = await fetch("/api/match-replies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientReply: trimmed,
          questions: items.map((f) => ({
            id: f.id,
            title: f.title,
            question: f.suggestedQuestion || `Clarify ${f.title}`,
            currentStatus: f.status,
          })),
          forceDemo: analysis.isDemo,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data?.error || "Auto-match failed. Try again.", "error");
        return;
      }

      const matches = (data.matches || []) as MatchedReplyItem[];
      if (matches.length === 0) {
        setMatchedInfo({
          count: 0,
          mode: data.mode || "demo",
          note:
            data.unmatchedNote ||
            "No direct matches detected. Try referencing each question topic.",
        });
        onNotify("No matching answers detected in that message.", "info");
        return;
      }

      const nextAnswers: Record<string, string> = { ...draftAnswers };
      const nextStatuses: Record<string, FindingStatus> = { ...draftStatuses };
      const ids: string[] = [];

      for (const m of matches) {
        nextAnswers[m.findingId] = m.answer;
        nextStatuses[m.findingId] = m.suggestedStatus;
        ids.push(m.findingId);
      }

      setDraftAnswers(nextAnswers);
      setDraftStatuses(nextStatuses);
      setMatchedIds(ids);
      setMatchedInfo({
        count: matches.length,
        mode: data.mode || "demo",
        note: data.unmatchedNote,
      });
      onNotify(
        `Matched ${matches.length} answer${matches.length === 1 ? "" : "s"}! Review and click Save All or save individually.`,
        "success"
      );
    } catch {
      onNotify("Network error while matching replies.", "error");
    } finally {
      setMatching(false);
    }
  };

  const handleSaveAllMatched = () => {
    const updates = matchedIds
      .map((id) => {
        const answer = (draftAnswers[id] || "").trim();
        if (!answer) return null;
        return {
          findingId: id,
          answer,
          status: draftStatuses[id] ?? "CONFIRMED",
        };
      })
      .filter((x): x is { findingId: string; answer: string; status: FindingStatus } => Boolean(x));

    if (updates.length === 0) return;
    if (onBulkApplyClarifications) {
      onBulkApplyClarifications(updates);
    } else {
      updates.forEach((u) => onSaveClarification(u.findingId, u.answer, u.status));
    }
    setMatchedIds([]);
  };

  const handleCreateShareLink = async () => {
    const payload = buildShareableQaPayload(analysis, studioName);
    if (payload.questions.length === 0) {
      onNotify("No open questions left to share.", "info");
      return;
    }
    const token = encodeShareableQa(payload);
    const url = `${window.location.origin}/q?d=${token}`;
    setShareUrl(url);
    const ok = await copyToClipboard(url);
    onNotify(
      ok
        ? "Shareable Client Q&A link copied!"
        : "Link generated below — copy it manually.",
      ok ? "success" : "info"
    );
  };

  const handleImportReplyCode = () => {
    const decoded = decodeClientAnswers(importCode);
    if (!decoded || decoded.answers.length === 0) {
      onNotify(
        "Could not read reply code. Make sure you pasted the full BR-ANSWERS:... code.",
        "error"
      );
      return;
    }

    const validIds = new Set(items.map((f) => f.id));
    const nextAnswers = { ...draftAnswers };
    const nextStatuses = { ...draftStatuses };
    const importedIds: string[] = [];

    for (const ans of decoded.answers) {
      if (!validIds.has(ans.id) || !ans.answer.trim()) continue;
      nextAnswers[ans.id] = ans.answer.trim();
      nextStatuses[ans.id] = "CONFIRMED";
      importedIds.push(ans.id);
    }

    if (importedIds.length === 0) {
      onNotify("This reply code doesn't match any questions in this project.", "error");
      return;
    }

    setDraftAnswers(nextAnswers);
    setDraftStatuses(nextStatuses);
    setMatchedIds(importedIds);
    setImportCode("");
    onNotify(
      `Imported ${importedIds.length} client answer${importedIds.length === 1 ? "" : "s"}${
        decoded.clientName ? ` from ${decoded.clientName}` : ""
      }. Review & click Save All!`,
      "success"
    );
  };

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

        {/* Action Toolbar: Progress + Feature #2 & #3 toggles */}
        <div className="bg-[var(--br-card)] border border-[var(--br-border)] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-[var(--br-accent)]" />
            <span className="text-sm font-medium text-[var(--br-ink)]">
              {resolvedCount} of {items.length} resolved
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowMatcher((v) => !v);
                setShowShare(false);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs font-semibold transition-colors cursor-pointer",
                showMatcher
                  ? "bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] border-[var(--br-dark-band)]"
                  : "bg-[var(--br-surface)] text-[var(--br-ink)] border-[var(--br-border-strong)] hover:border-[var(--br-accent)]"
              )}
            >
              <Wand2 className="w-3.5 h-3.5 text-[var(--br-accent)]" />
              Auto-Match Reply
            </button>
            <button
              type="button"
              disabled={openItems.length === 0 && !showShare}
              onClick={() => {
                setShowShare((v) => !v);
                setShowMatcher(false);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40",
                showShare
                  ? "bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] border-[var(--br-dark-band)]"
                  : "bg-[var(--br-surface)] text-[var(--br-ink)] border-[var(--br-border-strong)] hover:border-[var(--br-accent)]"
              )}
            >
              <Link2 className="w-3.5 h-3.5 text-[var(--br-accent)]" />
              Share Q&amp;A Link
            </button>
          </div>
        </div>

        {/* Feature #2: Reply Auto-Matcher Drawer */}
        {showMatcher && (
          <div className="border border-[var(--br-accent)] bg-[var(--br-surface)] p-5 space-y-3 animate-br-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[var(--br-ink)]">
                  Reply Auto-Matcher
                </p>
                <p className="text-xs text-[var(--br-muted)]">
                  Paste your client&apos;s full WhatsApp or email reply — BriefReady maps each answer to its matching question below.
                </p>
              </div>
            </div>
            <textarea
              rows={4}
              value={rawReplyText}
              onChange={(e) => setRawReplyText(e.target.value)}
              placeholder={"Example:\n1. We need 5 pages: Home, Services, About, Portfolio and Contact.\n2. Please host on Vercel under our account.\n3. Target launch is June 15. Still deciding budget."}
              className="w-full bg-[var(--br-bg)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3.5 py-2.5 text-sm text-[var(--br-ink)] placeholder:text-[var(--br-muted)] focus:outline-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--br-muted)]">
                {analysis.isDemo
                  ? "Uses local keyword matcher (Demo Mode)"
                  : "Uses AI reply matching (rate-limited server route)"}
              </span>
              <button
                type="button"
                disabled={matching || !rawReplyText.trim()}
                onClick={handleAutoMatch}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] disabled:opacity-45 text-white text-xs font-semibold cursor-pointer"
              >
                {matching ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Wand2 className="w-3.5 h-3.5" />
                )}
                {matching ? "Matching..." : "Auto-Match Answers"}
              </button>
            </div>
            {matchedInfo && (
              <div className="p-3 bg-[var(--br-card)] border border-[var(--br-border)] text-xs text-[var(--br-ink-2)]">
                <strong>
                  {matchedInfo.count} match{matchedInfo.count === 1 ? "" : "es"} found
                </strong>{" "}
                ({matchedInfo.mode}).
                {matchedInfo.note ? ` ${matchedInfo.note}` : ""}
              </div>
            )}
          </div>
        )}

        {/* Feature #3: Shareable Client Q&A Link + Reply Code Import */}
        {showShare && (
          <div className="border border-[var(--br-border-strong)] bg-[var(--br-surface)] p-5 space-y-5 animate-br-fade-up">
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[var(--br-ink)]">
                Shareable Client Q&amp;A Link ({openItems.length} open question
                {openItems.length === 1 ? "" : "s"})
              </p>
              <p className="text-xs text-[var(--br-muted)] leading-relaxed">
                Generates a standalone page link encoded right in the URL (no login
                or database required). Send it to your client so they can answer
                cleanly and send back a reply code.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={openItems.length === 0}
                  onClick={handleCreateShareLink}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] disabled:opacity-40 text-white text-xs font-semibold cursor-pointer"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  Generate &amp; Copy Q&amp;A Link
                </button>
                {shareUrl && (
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[var(--br-border-strong)] bg-[var(--br-card)] text-xs font-semibold text-[var(--br-ink)] hover:bg-[var(--br-card-hover)]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Preview Client Page
                  </a>
                )}
              </div>
              {shareUrl && (
                <input
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  aria-label="Shareable client Q&A URL"
                  className="w-full bg-[var(--br-bg)] border border-[var(--br-border)] px-3 py-2 text-xs text-[var(--br-ink-2)]"
                />
              )}
            </div>

            <div className="pt-4 border-t border-[var(--br-border)] space-y-2.5">
              <p className="text-sm font-semibold text-[var(--br-ink)] flex items-center gap-1.5">
                <Download className="w-4 h-4 text-[var(--br-accent)]" />
                Import Client Reply Code
              </p>
              <textarea
                rows={2}
                value={importCode}
                onChange={(e) => setImportCode(e.target.value)}
                placeholder="Paste the client's BR-ANSWERS:... reply code (or the full message containing it)..."
                className="w-full bg-[var(--br-bg)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3 py-2 text-xs text-[var(--br-ink)] focus:outline-none"
              />
              <button
                type="button"
                disabled={!importCode.trim()}
                onClick={handleImportReplyCode}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--br-dark-band)] hover:bg-[var(--br-accent)] disabled:opacity-40 text-[var(--br-dark-ink)] text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Import Answers into Form
              </button>
            </div>
          </div>
        )}

        {/* Save All Matched Banner */}
        {matchedIds.length > 0 && (
          <div className="px-4 py-3 bg-[var(--br-accent-soft)] border border-[var(--br-accent)] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-[var(--br-ink)]">
              {matchedIds.length} answer{matchedIds.length === 1 ? "" : "s"} auto-filled
              below. Review them, then save in one click.
            </span>
            <button
              type="button"
              onClick={handleSaveAllMatched}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save All ({matchedIds.length})
            </button>
          </div>
        )}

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
              const isAutoFilled = matchedIds.includes(finding.id);
              const currentAnswer = getAnswer(finding);
              const selectedStatus = draftStatuses[finding.id] ?? "CONFIRMED";

              return (
                <div
                  key={finding.id}
                  id={`clarify-${finding.id}`}
                  className={cn(
                    "border bg-[var(--br-surface)] transition-shadow",
                    isHighlighted
                      ? "border-[var(--br-accent)] ring-2 ring-[var(--br-accent)]"
                      : isAutoFilled
                        ? "border-[var(--br-accent)] border-l-[3px]"
                        : "border-[var(--br-border)]"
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
                      {isAutoFilled && (
                        <span className="px-1.5 py-0.5 bg-[var(--br-accent)] text-white text-[10px] font-semibold uppercase">
                          Matched
                        </span>
                      )}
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
                          setMatchedIds((prev) =>
                            prev.filter((id) => id !== finding.id)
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
