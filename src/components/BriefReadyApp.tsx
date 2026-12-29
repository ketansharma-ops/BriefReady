"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Tag, Info } from "lucide-react";
import { buildProjectBrief } from "@/lib/brief-builder";
import {
  hasCompletedOnboarding,
  loadDraft,
  markOnboardingCompleted,
  saveDraft,
} from "@/lib/storage";
import type {
  AnalysisApiStatus,
  AnalysisResult,
  ClarificationEvent,
  Finding,
  FindingStatus,
  ProjectBrief,
  ProjectCategory,
} from "@/lib/types";
import { generateId } from "@/lib/utils";
import { AnalysisProgress } from "./AnalysisProgress";
import { BrandMark } from "./BrandMark";
import { CategorySelectModal } from "./CategorySelectModal";
import { ClarificationEngine } from "./ClarificationEngine";
import { EvidenceInspector } from "./EvidenceInspector";
import { HeroSection } from "./HeroSection";
import { InitialLoader } from "./InitialLoader";
import { LandingSections } from "./LandingSections";
import { Navbar } from "./Navbar";
import { OnboardingModal } from "./OnboardingModal";
import { OutputGenerator } from "./OutputGenerator";
import { ProjectBriefEditor } from "./ProjectBriefEditor";
import { ResultsDashboard } from "./ResultsDashboard";
import { ThemeToggle } from "./ThemeToggle";
import { ToastStack, type ToastItem } from "./Toast";
import { VaguenessSection } from "./VaguenessSection";
import { WorkspaceSection } from "./WorkspaceSection";

type DashboardModule =
  | "requirements"
  | "vagueness"
  | "clarify"
  | "brief"
  | "export";

type AppView = "home" | "studio";

export function BriefReadyApp() {
  const [hydrated, setHydrated] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [view, setView] = useState<AppView>("home");

  // API provider status
  const [apiStatus, setApiStatus] = useState<AnalysisApiStatus | null>(null);
  const [useDemoMode, setUseDemoMode] = useState(false);

  // Workspace inputs
  const [requestText, setRequestText] = useState("");
  const [categoryMode, setCategoryMode] = useState<"auto" | "manual">("auto");
  const [manualCategory, setManualCategory] = useState<ProjectCategory | null>(
    null
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  // Analysis lifecycle
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisErrorCode, setAnalysisErrorCode] = useState<string | null>(
    null
  );
  const [lastAttemptDemo, setLastAttemptDemo] = useState(false);

  // Results & editing state
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [brief, setBrief] = useState<ProjectBrief | null>(null);
  const [activityLog, setActivityLog] = useState<ClarificationEvent[]>([]);
  const [activeModule, setActiveModule] =
    useState<DashboardModule>("requirements");
  const [inspectedFindingId, setInspectedFindingId] = useState<string | null>(
    null
  );
  const [clarifyFocusId, setClarifyFocusId] = useState<string | null>(null);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const stageTimersRef = useRef<number[]>([]);

  const notify = useCallback(
    (message: string, tone: "success" | "info" | "error" = "success") => {
      const id = generateId("toast");
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Hydrate onboarding, local draft, and check API provider availability
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const done = hasCompletedOnboarding();
      if (!done) {
        setShowOnboarding(true);
      }

      const draft = loadDraft();
      if (draft) {
        if (draft.requestText) setRequestText(draft.requestText);
        if (draft.categoryMode) setCategoryMode(draft.categoryMode);
        if (draft.manualCategory) setManualCategory(draft.manualCategory);
        if (draft.analysis) setAnalysis(draft.analysis);
        if (draft.brief) setBrief(draft.brief);
        if (Array.isArray(draft.activityLog)) setActivityLog(draft.activityLog);
      }

      setHydrated(true);
    });

    fetch("/api/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AnalysisApiStatus | null) => {
        if (cancelled) return;
        if (data) {
          setApiStatus(data);
          if (!data.liveAvailable) {
            setUseDemoMode(true);
          }
        }
      })
      .catch(() => {
        if (cancelled) return;
        setApiStatus({
          liveAvailable: false,
          provider: "none",
          model: null,
          envHint: "Could not check API status; Demo Mode is available.",
        });
        setUseDemoMode(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveDraft({
      requestText,
      categoryMode,
      manualCategory,
      analysis,
      brief,
      activityLog,
      savedAt: new Date().toISOString(),
    });
  }, [
    hydrated,
    requestText,
    categoryMode,
    manualCategory,
    analysis,
    brief,
    activityLog,
  ]);

  useEffect(() => {
    return () => {
      stageTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const scrollToWorkspace = useCallback((focusEditor = false) => {
    setView("home");
    window.setTimeout(() => {
      const el = document.getElementById("workspace");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (focusEditor) {
        window.setTimeout(() => {
          textareaRef.current?.focus();
        }, 320);
      }
    }, 30);
  }, []);

  const handleCloseOnboarding = useCallback(() => {
    markOnboardingCompleted();
    setShowOnboarding(false);
    scrollToWorkspace(true);
  }, [scrollToWorkspace]);

  const handleOpenCategoryModal = useCallback(() => {
    const trimmed = requestText.trim();
    if (!trimmed) {
      setValidationError(
        "Please paste a client request before continuing to analysis."
      );
      textareaRef.current?.focus();
      return;
    }
    if (trimmed.length < 8) {
      setValidationError(
        "Please paste at least a short sentence (minimum 8 characters)."
      );
      textareaRef.current?.focus();
      return;
    }
    setValidationError(null);
    setShowCategoryModal(true);
  }, [requestText]);

  const clearStageTimers = () => {
    stageTimersRef.current.forEach((id) => window.clearTimeout(id));
    stageTimersRef.current = [];
  };

  const runAnalysis = useCallback(
    async (overrideDemo?: boolean) => {
      if (isAnalysing) return;

      const trimmed = requestText.trim();
      if (!trimmed || trimmed.length < 8) {
        setValidationError(
          "Please paste at least a short client message (minimum 8 characters)."
        );
        setShowCategoryModal(false);
        return;
      }

      const forceDemo =
        overrideDemo ?? (useDemoMode || !apiStatus?.liveAvailable);

      setShowCategoryModal(false);
      setView("studio");
      setValidationError(null);
      setAnalysisError(null);
      setAnalysisErrorCode(null);
      setIsAnalysing(true);
      setLastAttemptDemo(forceDemo);
      setStageIndex(0);
      window.scrollTo({ top: 0, behavior: "smooth" });

      clearStageTimers();
      const delays = forceDemo
        ? [120, 260, 420, 580]
        : [350, 1100, 2100, 3400, 5200];
      delays.forEach((ms, idx) => {
        const timer = window.setTimeout(() => {
          setStageIndex((curr) => Math.max(curr, idx + 1));
        }, ms);
        stageTimersRef.current.push(timer);
      });

      try {
        const res = await fetch("/api/analyse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            requestText: trimmed,
            category: categoryMode === "manual" ? manualCategory : undefined,
            categoryMode,
            forceDemo,
          }),
        });

        const payload = await res.json();

        if (!res.ok) {
          clearStageTimers();
          setAnalysisError(
            payload?.error ||
              "Analysis request failed. Please retry or use Demo Mode."
          );
          setAnalysisErrorCode(payload?.code || `HTTP_${res.status}`);
          setIsAnalysing(false);
          return;
        }

        const result = payload as AnalysisResult;
        clearStageTimers();
        setStageIndex(5);

        const nextBrief = buildProjectBrief(result, 0);
        setAnalysis(result);
        setBrief(nextBrief);
        setActiveModule("requirements");
        setActivityLog([
          {
            id: generateId("ev"),
            timestamp: new Date().toISOString(),
            findingId: result.id,
            findingTitle: result.projectTitle,
            action: "brief_regenerated",
            summary: result.isDemo
              ? "Initial Demo Mode preview analysis completed and Brief v1 generated."
              : `Live AI analysis completed (${result.modelName}) with programmatic quote verification.`,
            sourceType: "Original Request",
          },
        ]);
        setIsAnalysing(false);
        window.scrollTo({ top: 0, behavior: "smooth" });

        notify(
          result.isDemo
            ? "Demo preview complete. Follow Steps 01 → 05."
            : "Project analysis complete! Follow Steps 01 → 05.",
          result.isDemo ? "info" : "success"
        );
      } catch {
        clearStageTimers();
        setAnalysisError(
          "Network error while contacting the analysis endpoint. Check your connection and retry, or try Demo Mode."
        );
        setAnalysisErrorCode("NETWORK_ERROR");
        setIsAnalysing(false);
      }
    },
    [
      isAnalysing,
      requestText,
      categoryMode,
      manualCategory,
      useDemoMode,
      apiStatus,
      notify,
    ]
  );

  const handleSaveClarification = useCallback(
    (findingId: string, answer: string, newStatus: FindingStatus) => {
      if (!analysis) return;
      const target = analysis.findings.find((f) => f.id === findingId);
      if (!target) return;

      const updatedFindings: Finding[] = analysis.findings.map((f) => {
        if (f.id !== findingId) return f;
        return {
          ...f,
          status: newStatus,
          clarificationAnswer: answer,
          clarificationUpdatedAt: new Date().toISOString(),
          sourceType: "Client Clarification",
          explanation:
            newStatus === "CONFIRMED"
              ? `${f.explanation} Resolved via client clarification.`
              : f.explanation,
          whyClassified: `Updated to ${newStatus} based on recorded client clarification while preserving the original request.`,
        };
      });

      setAnalysis({ ...analysis, findings: updatedFindings });
      setActivityLog((prev) => [
        {
          id: generateId("ev"),
          timestamp: new Date().toISOString(),
          findingId,
          findingTitle: target.title,
          action: "reclassified",
          fromStatus: target.status,
          toStatus: newStatus,
          summary: `Recorded client answer: "${answer.slice(0, 120)}${
            answer.length > 120 ? "…" : ""
          }" (${target.status} → ${newStatus}).`,
          sourceType: "Client Clarification",
        },
        ...prev,
      ]);

      notify(
        `Saved clarification for "${target.title}". Click Regenerate Brief to sync.`,
        "success"
      );
    },
    [analysis, notify]
  );

  const handleRegenerateBrief = useCallback(() => {
    if (!analysis) return;
    const nextVersion = (brief?.version ?? 0) + 1;
    const updatedBrief = buildProjectBrief(analysis, brief?.version ?? 0);
    setBrief(updatedBrief);
    setActiveModule("brief");
    setActivityLog((prev) => [
      {
        id: generateId("ev"),
        timestamp: new Date().toISOString(),
        findingId: analysis.id,
        findingTitle: `Project Brief v${nextVersion}`,
        action: "brief_regenerated",
        summary: `Regenerated project brief from current verified findings and recorded client clarifications.`,
        sourceType: "Client Clarification",
      },
      ...prev,
    ]);
    notify(`Project Brief v${nextVersion} regenerated.`, "success");
    window.setTimeout(() => {
      document
        .getElementById("analysis-step-anchor")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  }, [analysis, brief, notify]);

  const handleBackToHome = useCallback(() => {
    setAnalysisError(null);
    setAnalysisErrorCode(null);
    setInspectedFindingId(null);
    setClarifyFocusId(null);
    setView("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const inspectedFinding =
    analysis?.findings.find((f) => f.id === inspectedFindingId) ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--br-bg)] text-[var(--br-ink)]">
      <InitialLoader ready={hydrated} onDone={() => setLoaderDone(true)} />

      <OnboardingModal
        open={loaderDone && showOnboarding}
        onGetStarted={handleCloseOnboarding}
        onSkip={handleCloseOnboarding}
      />

      <CategorySelectModal
        open={showCategoryModal}
        requestText={requestText}
        categoryMode={categoryMode}
        onChangeCategoryMode={setCategoryMode}
        manualCategory={manualCategory}
        onChangeManualCategory={setManualCategory}
        useDemoMode={useDemoMode}
        onChangeUseDemoMode={setUseDemoMode}
        apiStatus={apiStatus}
        onConfirm={() => runAnalysis()}
        onClose={() => setShowCategoryModal(false)}
      />

      {view === "home" ? (
        <>
          <Navbar
            onStartAnalysing={() => scrollToWorkspace(true)}
            engineLabel={apiStatus?.envHint || "Checking AI engine status..."}
            isLive={Boolean(apiStatus?.liveAvailable && !useDemoMode)}
          />

          <main className="flex-1">
            <HeroSection
              onAnalyseClick={() => scrollToWorkspace(true)}
              onHowItWorksClick={() => {
                document
                  .getElementById("how-it-works")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            />

            <WorkspaceSection
              requestText={requestText}
              onChangeRequestText={(val) => {
                setRequestText(val);
                if (validationError) setValidationError(null);
              }}
              validationError={validationError}
              isAnalysing={isAnalysing}
              onOpenSetup={handleOpenCategoryModal}
              onPasteSuccess={() => notify("Pasted from clipboard.", "info")}
              hasExistingResults={Boolean(analysis && brief)}
              onResumeResults={() => {
                setView("studio");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              textareaRef={textareaRef}
            />

            <LandingSections onStartAnalysing={() => scrollToWorkspace(true)} />
          </main>
        </>
      ) : (
        /* Dedicated, distraction-free Guided Analysis Studio */
        <div className="min-h-screen flex flex-col">
          <header
            className="sticky top-0 z-40 border-b border-[var(--br-border)] backdrop-blur-sm"
            style={{ backgroundColor: "var(--br-header-bg)" }}
          >
            <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={handleBackToHome}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--br-border-strong)] bg-[var(--br-surface)] hover:bg-[var(--br-card)] text-xs font-semibold text-[var(--br-ink)] transition-colors cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Back to Input</span>
                </button>
                <div className="hidden sm:flex items-center gap-2 min-w-0">
                  <BrandMark className="w-6 h-6" />
                  <span className="font-display text-sm font-bold text-[var(--br-ink)] truncate">
                    {analysis && !isAnalysing
                      ? analysis.projectTitle
                      : "BriefReady Studio"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {analysis && !isAnalysing && (
                  <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--br-card)] border border-[var(--br-border)] text-xs font-medium text-[var(--br-ink-2)]">
                    <Tag className="w-3 h-3 text-[var(--br-accent)]" />
                    {analysis.category}
                  </span>
                )}
                {analysis?.isDemo && !isAnalysing && (
                  <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--br-peach)] border border-[var(--br-peach-border)] text-xs font-semibold text-[var(--br-peach-ink)]">
                    <Info className="w-3 h-3" />
                    Demo
                  </span>
                )}
                <ThemeToggle />
              </div>
            </div>
          </header>

          <main className="flex-1">
            {isAnalysing || analysisError ? (
              <AnalysisProgress
                activeStageIndex={stageIndex}
                error={analysisError}
                errorCode={analysisErrorCode}
                isLiveRequest={!lastAttemptDemo}
                onRetry={() => runAnalysis(lastAttemptDemo)}
                onUseDemo={() => runAnalysis(true)}
                onCancel={handleBackToHome}
              />
            ) : analysis && brief ? (
              <ResultsDashboard
                analysis={analysis}
                onInspectFinding={(f) => setInspectedFindingId(f.id)}
                onNewAnalysis={handleBackToHome}
                activeModule={activeModule}
                onChangeModule={setActiveModule}
              >
                {activeModule === "vagueness" && (
                  <VaguenessSection
                    analysis={analysis}
                    onNotify={notify}
                    onGoToClarify={() => {
                      setActiveModule("clarify");
                      window.setTimeout(() => {
                        document
                          .getElementById("analysis-step-anchor")
                          ?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }, 40);
                    }}
                  />
                )}
                {activeModule === "clarify" && (
                  <ClarificationEngine
                    analysis={analysis}
                    activityLog={activityLog}
                    focusedFindingId={clarifyFocusId}
                    onSaveClarification={handleSaveClarification}
                    onRegenerateBrief={handleRegenerateBrief}
                    onNotify={notify}
                  />
                )}
                {activeModule === "brief" && (
                  <ProjectBriefEditor
                    brief={brief}
                    onUpdateBrief={setBrief}
                    onRegenerate={handleRegenerateBrief}
                    onNotify={notify}
                  />
                )}
                {activeModule === "export" && (
                  <OutputGenerator
                    analysis={analysis}
                    brief={brief}
                    onNotify={notify}
                  />
                )}
              </ResultsDashboard>
            ) : null}
          </main>
        </div>
      )}

      <EvidenceInspector
        finding={inspectedFinding}
        originalRequest={analysis?.originalRequest || ""}
        onClose={() => setInspectedFindingId(null)}
        onJumpToClarify={(findingId) => {
          setActiveModule("clarify");
          setClarifyFocusId(findingId);
        }}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
