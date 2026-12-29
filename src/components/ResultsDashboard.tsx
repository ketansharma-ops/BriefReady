"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  HelpCircle,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  RotateCcw,
  Eye,
  Info,
  Clock,
  Tag,
  ArrowLeft,
  ArrowRight,
  Check,
} from "lucide-react";
import type { AnalysisResult, Finding, FindingStatus } from "@/lib/types";
import { cn, formatTimestamp } from "@/lib/utils";

interface ResultsDashboardProps {
  analysis: AnalysisResult;
  onInspectFinding: (finding: Finding) => void;
  onNewAnalysis: () => void;
  activeModule: "requirements" | "vagueness" | "clarify" | "brief" | "export";
  onChangeModule: (
    m: "requirements" | "vagueness" | "clarify" | "brief" | "export"
  ) => void;
  children?: React.ReactNode;
}

export function ResultsDashboard({
  analysis,
  onInspectFinding,
  onNewAnalysis,
  activeModule,
  onChangeModule,
  children,
}: ResultsDashboardProps) {
  const [statusFilter, setStatusFilter] = useState<"ALL" | FindingStatus>("ALL");
  const [visitedModules, setVisitedModules] = useState<string[]>(["requirements"]);

  const counts = useMemo(() => {
    const confirmed = analysis.findings.filter((f) => f.status === "CONFIRMED").length;
    const unclear = analysis.findings.filter((f) => f.status === "UNCLEAR").length;
    const missing = analysis.findings.filter((f) => f.status === "MISSING").length;
    return { confirmed, unclear, missing, open: unclear + missing };
  }, [analysis.findings]);

  const filteredFindings = useMemo(() => {
    if (statusFilter === "ALL") return analysis.findings;
    return analysis.findings.filter((f) => f.status === statusFilter);
  }, [analysis.findings, statusFilter]);

  const modules: Array<{
    id: "requirements" | "vagueness" | "clarify" | "brief" | "export";
    num: string;
    label: string;
    shortDesc: string;
    guideTitle: string;
    guideBody: string;
    nextLabel?: string;
    count?: number;
  }> = [
    {
      id: "requirements",
      num: "01",
      label: "Requirements",
      shortDesc: "Review extracted items",
      guideTitle: "Start here: Review what the client actually asked for.",
      guideBody:
        "Inspect each Confirmed, Unclear, or Missing item below. Click any card to verify the exact source wording in the Evidence Inspector, then move to Step 02.",
      nextLabel: "Next: Vagueness & Gaps",
      count: analysis.findings.length,
    },
    {
      id: "vagueness",
      num: "02",
      label: "Vagueness & Gaps",
      shortDesc: "Spot unclear words",
      guideTitle: "Understand what is risky or undefined.",
      guideBody:
        "These subjective phrases and omitted decisions could cause scope creep or delays. Copy any suggested question directly, or move to Step 03 to record answers.",
      nextLabel: "Next: Clarify Questions",
      count: analysis.vaguenessItems.length + counts.missing,
    },
    {
      id: "clarify",
      num: "03",
      label: "Clarify Questions",
      shortDesc: "Record client answers",
      guideTitle: "Resolve open questions one by one.",
      guideBody:
        "Paste replies from your client and save them to update statuses safely without losing the original request. Click Regenerate Brief when ready, or move to Step 04.",
      nextLabel: "Next: Project Brief",
      count: counts.open,
    },
    {
      id: "brief",
      num: "04",
      label: "Project Brief",
      shortDesc: "Edit final document",
      guideTitle: "Review and customize your 11-section project brief.",
      guideBody:
        "Edit lines inline, add internal notes, or remove items you don't need. Anything unresolved stays clearly marked \"To be confirmed.\"",
      nextLabel: "Next: Export & Share",
    },
    {
      id: "export",
      num: "05",
      label: "Export & Share",
      shortDesc: "Download or copy",
      guideTitle: "Send or hand off your brief in four ready formats.",
      guideBody:
        "Pick WhatsApp Message, Formal Email, PDF Project Brief, or Developer Handoff. Preview and edit before copying or downloading.",
      count: 4,
    },
  ];

  const activeIndex = Math.max(
    0,
    modules.findIndex((m) => m.id === activeModule)
  );
  const currentStep = modules[activeIndex];
  const prevStep = activeIndex > 0 ? modules[activeIndex - 1] : null;
  const nextStep =
    activeIndex < modules.length - 1 ? modules[activeIndex + 1] : null;

  const goToStep = (
    stepId: "requirements" | "vagueness" | "clarify" | "brief" | "export",
    scroll = true
  ) => {
    setVisitedModules((prev) =>
      prev.includes(stepId) ? prev : [...prev, stepId]
    );
    onChangeModule(stepId);
    if (scroll) {
      window.setTimeout(() => {
        document
          .getElementById("analysis-step-anchor")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 40);
    }
  };

  return (
    <section
      id="results-dashboard"
      className="border-b border-[var(--br-border)] bg-[var(--br-surface)] py-12 lg:py-16 scroll-mt-16"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {analysis.isDemo && (
          <div className="flex items-start sm:items-center gap-3 px-4 py-3 rounded-xl bg-[var(--br-peach-bg)] border border-[var(--br-peach-border)] text-[var(--br-ink)]">
            <Info className="w-4 h-4 text-[var(--br-peach-ink)] shrink-0 mt-0.5 sm:mt-0" />
            <p className="text-sm leading-snug">
              <strong className="font-semibold text-[var(--br-peach-ink)]">
                DEMO MODE PREVIEW:
              </strong>{" "}
              {analysis.demoNotice ||
                "Results are generated locally for UI testing — configure GEMINI_API_KEY or OPENAI_API_KEY for live AI analysis."}
            </p>
          </div>
        )}

        {analysis.unverifiedEvidenceCount > 0 && (
          <div className="flex items-start gap-3 px-4 py-3 rounded-xl bg-[var(--br-accent-soft)] border border-[var(--br-accent-border)] text-sm">
            <ShieldAlert className="w-4 h-4 text-[#F45127] shrink-0 mt-0.5" />
            <p className="text-[var(--br-ink)]">
              <strong>Evidence Guardrail:</strong>{" "}
              {analysis.unverifiedEvidenceCount} returned quote
              {analysis.unverifiedEvidenceCount === 1 ? "" : "s"} could not be
              matched verbatim and{" "}
              {analysis.unverifiedEvidenceCount === 1 ? "was" : "were"} NOT
              presented as verified evidence.
            </p>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 pb-6 border-b border-[var(--br-border)]">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--br-accent-soft)] border border-[var(--br-accent-border)] text-[#F45127] font-mono text-[11px] font-medium">
                <Tag className="w-3 h-3" />
                {analysis.category}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--br-surface-elevated)] border border-[var(--br-border)] text-[var(--br-muted)] font-mono text-[11px]">
                <Clock className="w-3 h-3" />
                {formatTimestamp(analysis.analyzedAt)}
              </span>
              <span className="font-mono text-[11px] text-[var(--br-muted)]">
                {analysis.isDemo ? "Demo Rule Engine" : analysis.modelName}
              </span>
            </div>
            <h2 className="font-display text-5xl sm:text-6xl leading-[0.9] text-[var(--br-ink)]">
              Your Project Analysis
            </h2>
            <p className="text-sm sm:text-[15px] text-[var(--br-ink-secondary)] max-w-3xl leading-relaxed">
              {analysis.executiveSummary}
            </p>
          </div>

          <button
            type="button"
            onClick={onNewAnalysis}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--br-surface-elevated)] hover:bg-[var(--br-surface-hover)] border border-[var(--br-border-strong)] text-xs font-medium text-[var(--br-ink)] transition-colors cursor-pointer shrink-0 self-start lg:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Start New Analysis
          </button>
        </div>

        {/* Original Request Preview */}
        <div className="rounded-xl bg-[var(--br-surface-sunken)] border border-[var(--br-border)] px-4 py-3 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
          <span className="label-meta text-[var(--br-muted)] shrink-0 pt-0.5">
            Source
          </span>
          <p className="text-sm text-[var(--br-ink-secondary)] leading-relaxed line-clamp-2">
            &ldquo;{analysis.originalRequest}&rdquo;
          </p>
        </div>

        {/* 3 Elevated Summary Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => {
              goToStep("requirements", false);
              setStatusFilter(statusFilter === "CONFIRMED" ? "ALL" : "CONFIRMED");
            }}
            className={cn(
              "text-left p-5 rounded-2xl border transition-all hover:-translate-y-0.5 cursor-pointer bg-gradient-to-br from-[#F45127]/18 via-[var(--br-surface-elevated)] to-[var(--br-surface-elevated)]",
              statusFilter === "CONFIRMED" && activeModule === "requirements"
                ? "border-[#F45127] ring-1 ring-[#F45127]/40"
                : "border-[var(--br-border)] hover:border-[#F45127]/50"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="label-meta font-semibold text-[#F45127]">
                CONFIRMED
              </span>
              <div className="w-8 h-8 rounded-lg bg-[#F45127] text-white flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <p className="font-display text-6xl leading-none mt-3 tabular-nums text-[var(--br-ink)]">
              {counts.confirmed}
            </p>
            <p className="text-xs text-[var(--br-muted)] mt-1.5">
              Explicitly stated or verified by client clarification
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              goToStep("requirements", false);
              setStatusFilter(statusFilter === "UNCLEAR" ? "ALL" : "UNCLEAR");
            }}
            className={cn(
              "text-left p-5 rounded-2xl border transition-all hover:-translate-y-0.5 cursor-pointer bg-[var(--br-peach-bg)]",
              statusFilter === "UNCLEAR" && activeModule === "requirements"
                ? "border-[var(--br-peach-ink)] ring-1 ring-[var(--br-peach-ink)]/30"
                : "border-[var(--br-peach-border)] hover:border-[var(--br-peach-ink)]/50"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="label-meta font-semibold text-[var(--br-peach-ink)]">
                UNCLEAR
              </span>
              <div className="w-8 h-8 rounded-lg bg-black/15 text-[var(--br-peach-ink)] flex items-center justify-center">
                <HelpCircle className="w-4 h-4" />
              </div>
            </div>
            <p className="font-display text-6xl leading-none mt-3 tabular-nums text-[var(--br-ink)]">
              {counts.unclear}
            </p>
            <p className="text-xs text-[var(--br-ink-secondary)] opacity-85 mt-1.5">
              Mentioned, but scope or measurable meaning is unsettled
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              goToStep("requirements", false);
              setStatusFilter(statusFilter === "MISSING" ? "ALL" : "MISSING");
            }}
            className={cn(
              "text-left p-5 rounded-2xl border transition-all hover:-translate-y-0.5 cursor-pointer bg-[var(--br-surface-elevated)]",
              statusFilter === "MISSING" && activeModule === "requirements"
                ? "border-[var(--br-ink)] ring-1 ring-[var(--br-ink)]/25"
                : "border-[var(--br-border)] hover:border-[var(--br-border-strong)]"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="label-meta font-semibold text-[var(--br-ink-secondary)]">
                MISSING
              </span>
              <div className="w-8 h-8 rounded-lg bg-[var(--br-surface-hover)] text-[var(--br-ink-secondary)] flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
            </div>
            <p className="font-display text-6xl leading-none mt-3 tabular-nums text-[var(--br-ink)]">
              {counts.missing}
            </p>
            <p className="text-xs text-[var(--br-muted)] mt-1.5">
              Important decisions not yet specified in the request
            </p>
          </button>
        </div>

        {/* Guided 5-Step Pipeline Rail */}
        <div id="analysis-step-anchor" className="scroll-mt-20 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="label-meta text-[var(--br-ink)] font-semibold">
              Guided Sequence · Step {currentStep.num} of 05
            </span>
            <span className="text-xs text-[var(--br-muted)]">
              Follow 01 → 05 or click any step to jump directly
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Analysis steps"
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5"
          >
            {modules.map((mod, idx) => {
              const active = activeModule === mod.id;
              const completed =
                idx < activeIndex || (visitedModules.includes(mod.id) && !active);
              return (
                <button
                  key={mod.id}
                  role="tab"
                  id={`tab-${mod.id}`}
                  aria-controls={`panel-${mod.id}`}
                  aria-selected={active}
                  type="button"
                  onClick={() => goToStep(mod.id, false)}
                  className={cn(
                    "text-left px-4 py-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2",
                    active
                      ? "bg-[#F45127] text-white border-[#F45127] shadow-lg shadow-[#F45127]/20"
                      : "bg-[var(--br-surface-elevated)] text-[var(--br-ink-secondary)] border-[var(--br-border)] hover:border-[var(--br-border-strong)] hover:bg-[var(--br-surface-hover)]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center justify-center w-6 h-6 rounded-md font-mono text-[11px] font-semibold",
                        active
                          ? "bg-white/20 text-white"
                          : completed
                            ? "bg-[var(--br-accent-soft)] text-[#F45127]"
                            : "bg-[var(--br-surface-sunken)] text-[var(--br-muted)]"
                      )}
                    >
                      {completed && idx < activeIndex ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        mod.num
                      )}
                    </span>
                    {typeof mod.count === "number" && (
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold tabular-nums",
                          active
                            ? "bg-white/20 text-white"
                            : "bg-[var(--br-surface-sunken)] text-[var(--br-ink-secondary)]"
                        )}
                      >
                        {mod.count}
                      </span>
                    )}
                  </div>
                  <div>
                    <p
                      className={cn(
                        "font-semibold text-sm leading-tight",
                        active ? "text-white" : "text-[var(--br-ink)]"
                      )}
                    >
                      {mod.label}
                    </p>
                    <p
                      className={cn(
                        "text-[11px] mt-0.5 leading-snug",
                        active ? "text-white/85" : "text-[var(--br-muted)]"
                      )}
                    >
                      {mod.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Step Guidance Callout */}
          <div className="rounded-xl bg-[var(--br-surface-elevated)] border border-[var(--br-border)] px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[var(--br-ink)]">
                Step {currentStep.num}: {currentStep.guideTitle}
              </p>
              <p className="text-xs sm:text-sm text-[var(--br-muted)] leading-relaxed">
                {currentStep.guideBody}
              </p>
            </div>
            {nextStep && (
              <button
                type="button"
                onClick={() => goToStep(nextStep.id)}
                className="inline-flex items-center justify-center gap-2 bg-[#F45127] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors cursor-pointer shrink-0 self-start md:self-center"
              >
                {currentStep.nextLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Step Content */}
        {activeModule === "requirements" ? (
          <div
            role="tabpanel"
            id="panel-requirements"
            aria-labelledby="tab-requirements"
            className="space-y-6 animate-br-fade-up"
          >
            {/* Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: "ALL", label: `All (${analysis.findings.length})` },
                    { id: "CONFIRMED", label: `Confirmed (${counts.confirmed})` },
                    { id: "UNCLEAR", label: `Unclear (${counts.unclear})` },
                    { id: "MISSING", label: `Missing (${counts.missing})` },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={cn(
                      "px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                      statusFilter === pill.id
                        ? "bg-[var(--br-ink)] text-[var(--br-bg)] border-[var(--br-ink)]"
                        : "bg-[var(--br-surface-elevated)] text-[var(--br-ink-secondary)] border-[var(--br-border)] hover:border-[var(--br-border-strong)]"
                    )}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-[var(--br-muted)]">
                Click any card to inspect exact evidence
              </span>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFindings.map((finding) => (
                <article
                  key={finding.id}
                  onClick={() => onInspectFinding(finding)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onInspectFinding(finding);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`Inspect evidence for ${finding.title}`}
                  className={cn(
                    "group flex flex-col justify-between p-5 rounded-2xl border border-[var(--br-border)] hover:border-[#F45127]/45 bg-[var(--br-surface-elevated)] transition-all hover:-translate-y-0.5 cursor-pointer br-focus",
                    finding.status === "CONFIRMED" &&
                      "border-l-[3px] border-l-[#F45127]",
                    finding.status === "UNCLEAR" &&
                      "border-l-[3px] border-l-[var(--br-peach-ink)]"
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold",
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
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-[var(--br-muted)]">
                          {finding.requirementType}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-[var(--br-surface-sunken)] border border-[var(--br-border)] font-mono text-[10px] text-[var(--br-ink-secondary)]">
                          {finding.priority}
                        </span>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-[16px] text-[var(--br-ink)] leading-snug group-hover:text-[#F45127] transition-colors">
                        {finding.title}
                      </h3>
                      <p className="text-sm text-[var(--br-ink-secondary)] mt-1.5 leading-relaxed">
                        {finding.explanation}
                      </p>
                    </div>

                    <div className="rounded-xl p-3 bg-[var(--br-surface-sunken)] border border-[var(--br-border)]">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--br-muted)]">
                          Evidence · {finding.sourceType}
                        </span>
                        {finding.evidenceVerification === "verified" && (
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#F45127]">
                            <ShieldCheck className="w-3 h-3" />
                            Verified
                          </span>
                        )}
                        {finding.evidenceVerification === "unverified" && (
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--br-peach-ink)]">
                            <ShieldAlert className="w-3 h-3" />
                            Unverified
                          </span>
                        )}
                      </div>
                      {finding.status === "MISSING" ? (
                        <p className="text-xs italic text-[var(--br-muted)]">
                          Not specified in the original request.
                        </p>
                      ) : finding.evidenceVerification === "verified" &&
                        finding.verifiedQuote ? (
                        <p className="text-xs font-medium text-[var(--br-ink)] leading-relaxed">
                          &ldquo;{finding.verifiedQuote}&rdquo;
                        </p>
                      ) : (
                        <p className="text-xs italic text-[var(--br-peach-ink)]">
                          Quote could not be verified verbatim — inspect before confirming.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-[var(--br-border)]">
                    <div className="flex flex-wrap gap-2">
                      {finding.impactAreas.slice(0, 3).map((area) => (
                        <span
                          key={area}
                          className="font-mono text-[10px] text-[var(--br-muted)]"
                        >
                          #{area}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--br-ink-secondary)] group-hover:text-[#F45127] transition-colors">
                      <Eye className="w-3.5 h-3.5" />
                      Inspect
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {analysis.assumptionsAvoided.length > 0 && (
              <div className="rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] p-5">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck className="w-4 h-4 text-[#F45127]" />
                  <span className="label-meta text-[#F45127]">
                    Assumptions Intentionally Avoided
                  </span>
                </div>
                <ul className="grid sm:grid-cols-2 gap-2.5">
                  {analysis.assumptionsAvoided.map((note, idx) => (
                    <li
                      key={idx}
                      className="text-sm text-[var(--br-ink-secondary)] flex items-start gap-2 leading-snug"
                    >
                      <span className="text-[#F45127] font-mono text-xs mt-0.5">
                        —
                      </span>
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div
            role="tabpanel"
            id={`panel-${activeModule}`}
            aria-labelledby={`tab-${activeModule}`}
            className="animate-br-fade-up"
          >
            {children}
          </div>
        )}

        {/* Bottom Stepper Bar */}
        <div className="pt-6 border-t border-[var(--br-border)] flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
          <div>
            {prevStep ? (
              <button
                type="button"
                onClick={() => goToStep(prevStep.id)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--br-surface-elevated)] hover:bg-[var(--br-surface-hover)] text-[var(--br-ink)] border border-[var(--br-border-strong)] text-xs font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back: {prevStep.num} {prevStep.label}
              </button>
            ) : (
              <span className="text-xs text-[var(--br-muted)]">
                Step 01 of 05 · Start of review
              </span>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5">
            {modules.map((m, i) => (
              <button
                key={m.id}
                type="button"
                aria-label={`Go to step ${m.num}: ${m.label}`}
                onClick={() => goToStep(m.id)}
                className={cn(
                  "h-1.5 rounded-full transition-all cursor-pointer",
                  i === activeIndex
                    ? "w-8 bg-[#F45127]"
                    : i < activeIndex
                      ? "w-3 bg-[var(--br-ink-secondary)]"
                      : "w-3 bg-[var(--br-border-strong)] hover:bg-[var(--br-muted)]"
                )}
              />
            ))}
          </div>

          <div>
            {nextStep ? (
              <button
                type="button"
                onClick={() => goToStep(nextStep.id)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F45127] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold shadow-lg shadow-[#F45127]/20 transition-all hover:-translate-y-0.5 cursor-pointer"
              >
                {currentStep.nextLabel}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onNewAnalysis}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[var(--br-ink)] text-[var(--br-bg)] hover:opacity-90 text-xs font-semibold transition-opacity cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Finish &amp; Start New Analysis
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
