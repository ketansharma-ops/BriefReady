"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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
import { ToastStack, type ToastItem } from "./Toast";
import { VaguenessSection } from "./VaguenessSection";
import { WorkspaceSection } from "./WorkspaceSection";

type DashboardModule =
  | "requirements"
  | "vagueness"
  | "clarify"
  | "brief"
  | "export";

export function BriefReadyApp() {
  const [hydrated, setHydrated] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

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
  const progressRef = useRef<HTMLDivElement | null>(null);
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

  // Persist draft locally whenever key state changes (after hydration)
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

  // Clear stage timers on unmount
  useEffect(() => {
    return () => {
      stageTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const scrollToWorkspace = useCallback((focusEditor = false) => {
    const el = document.getElementById("workspace");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (focusEditor) {
      window.setTimeout(() => {
        textareaRef.current?.focus();
      }, 380);
    }
  }, []);

  const handleCloseOnboarding = useCallback(() => {
    markOnboardingCompleted();
    setShowOnboarding(false);
    scrollToWorkspace(true);
  }, [scrollToWorkspace]);

  const clearStageTimers = () => {
    stageTimersRef.current.forEach((id) => window.clearTimeout(id));
    stageTimersRef.current = [];
  };

  const runAnalysis = useCallback(
    async (overrideDemo?: boolean) => {
      if (isAnalysing) return;

      const trimmed = requestText.trim();
      if (!trimmed) {
        setValidationError(
          "Please paste a client request before running the analysis."
        );
        textareaRef.current?.focus();
        return;
      }
      if (trimmed.length < 8) {
        setValidationError(
          "Please paste at least a short sentence (minimum 8 characters) so requirements can be analysed."
        );
        textareaRef.current?.focus();
        return;
      }
      if (categoryMode === "manual" && !manualCategory) {
        setValidationError(
          "Please choose a category in Manual mode or switch back to Auto Detect."
        );
        return;
      }

      const forceDemo =
        overrideDemo ?? (useDemoMode || !apiStatus?.liveAvailable);

      setValidationError(null);
      setAnalysisError(null);
      setAnalysisErrorCode(null);
      setIsAnalysing(true);
      setLastAttemptDemo(forceDemo);
      setStageIndex(0);

      // Smoothly bring progress into view
      window.setTimeout(() => {
        progressRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 60);

      // Advance visible stage indicators through actual pipeline wait (capped before final stage 5 until response arrives)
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

        notify(
          result.isDemo
            ? "Demo preview complete. Review findings below."
            : "Project analysis complete! All quotes verified.",
          result.isDemo ? "info" : "success"
        );

        window.setTimeout(() => {
          document
            .getElementById("results-dashboard")
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 120);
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

      const updatedAnalysis: AnalysisResult = {
        ...analysis,
        findings: updatedFindings,
      };

      setAnalysis(updatedAnalysis);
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
  }, [analysis, brief, notify]);

  const handleNewAnalysis = useCallback(() => {
    setAnalysis(null);
    setBrief(null);
    setAnalysisError(null);
    setInspectedFindingId(null);
    setClarifyFocusId(null);
    setActiveModule("requirements");
    scrollToWorkspace(true);
  }, [scrollToWorkspace]);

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
          categoryMode={categoryMode}
          onChangeCategoryMode={setCategoryMode}
          manualCategory={manualCategory}
          onChangeManualCategory={setManualCategory}
          useDemoMode={useDemoMode}
          onChangeUseDemoMode={setUseDemoMode}
          apiStatus={apiStatus}
          isAnalysing={isAnalysing}
          validationError={validationError}
          onAnalyse={() => runAnalysis()}
          onPasteSuccess={() => notify("Pasted from clipboard.", "info")}
          hasExistingResults={Boolean(analysis)}
          textareaRef={textareaRef}
        />

        <div ref={progressRef} className="scroll-mt-16">
          {(isAnalysing || analysisError) && (
            <AnalysisProgress
              activeStageIndex={stageIndex}
              error={analysisError}
              errorCode={analysisErrorCode}
              isLiveRequest={!lastAttemptDemo}
              onRetry={() => runAnalysis(lastAttemptDemo)}
              onUseDemo={() => runAnalysis(true)}
              onCancel={() => {
                setAnalysisError(null);
                setAnalysisErrorCode(null);
                scrollToWorkspace(true);
              }}
            />
          )}
        </div>

        {analysis && brief && !isAnalysing && (
          <ResultsDashboard
            analysis={analysis}
            onInspectFinding={(f) => setInspectedFindingId(f.id)}
            onNewAnalysis={handleNewAnalysis}
            activeModule={activeModule}
            onChangeModule={setActiveModule}
          >
            {activeModule === "vagueness" && (
              <VaguenessSection
                analysis={analysis}
                onNotify={notify}
                onGoToClarify={() => setActiveModule("clarify")}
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
        )}

        <LandingSections onStartAnalysing={() => scrollToWorkspace(true)} />
      </main>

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
