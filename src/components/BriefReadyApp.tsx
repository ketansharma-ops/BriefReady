"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Tag, Info, FolderOpen } from "lucide-react";
import { buildProjectBrief } from "@/lib/brief-builder";
import {
  deleteProject,
  hasCompletedOnboarding,
  loadBranding,
  loadDraft,
  loadProjects,
  markOnboardingCompleted,
  saveBranding,
  saveDraft,
  upsertProject,
} from "@/lib/storage";
import {
  DEFAULT_BRAND_SETTINGS,
  type AnalysisApiStatus,
  type AnalysisResult,
  type BrandSettings,
  type ClarificationEvent,
  type Finding,
  type FindingStatus,
  type ProjectBrief,
  type ProjectCategory,
  type SavedProject,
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
import { SavedProjectsDrawer } from "./SavedProjectsDrawer";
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
  const [showProjectsDrawer, setShowProjectsDrawer] = useState(false);
  const [view, setView] = useState<AppView>("home");

  // Feature #6: Saved Projects Library
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  // Feature #9: PDF & Studio Branding
  const [branding, setBranding] = useState<BrandSettings>(DEFAULT_BRAND_SETTINGS);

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

  // Results, Brief & Feature #5 Version History
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [brief, setBrief] = useState<ProjectBrief | null>(null);
  const [briefHistory, setBriefHistory] = useState<ProjectBrief[]>([]);
  const [activityLog, setActivityLog] = useState<ClarificationEvent[]>([]);
  const [activeModule, setActiveModule] =
    useState<DashboardModule>("requirements");
  const [inspectedFindingId, setInspectedFindingId] = useState<string | null>(
    null
  );
  const [clarifyFocusId, setClarifyFocusId] = useState<string | null>(null);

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

  // Hydrate onboarding, local draft, projects library, branding, and API status
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      if (!hasCompletedOnboarding()) setShowOnboarding(true);

      setProjects(loadProjects());
      setBranding(loadBranding());

      const draft = loadDraft();
      if (draft) {
        if (draft.activeProjectId) setActiveProjectId(draft.activeProjectId);
        if (draft.requestText) setRequestText(draft.requestText);
        if (draft.categoryMode) setCategoryMode(draft.categoryMode);
        if (draft.manualCategory) setManualCategory(draft.manualCategory);
        if (draft.analysis) setAnalysis(draft.analysis);
        if (draft.brief) setBrief(draft.brief);
        if (Array.isArray(draft.briefHistory)) setBriefHistory(draft.briefHistory);
        else if (draft.brief) setBriefHistory([draft.brief]);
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
          if (!data.liveAvailable) setUseDemoMode(true);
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

  // Persist active draft locally
  useEffect(() => {
    if (!hydrated) return;
    saveDraft({
      activeProjectId,
      requestText,
      categoryMode,
      manualCategory,
      analysis,
      brief,
      briefHistory,
      activityLog,
      savedAt: new Date().toISOString(),
    });
  }, [
    hydrated,
    activeProjectId,
    requestText,
    categoryMode,
    manualCategory,
    analysis,
    brief,
    briefHistory,
    activityLog,
  ]);

  // Persist active project into the Saved Projects Library whenever analysis/brief updates
  useEffect(() => {
    if (!hydrated || !activeProjectId || !analysis) return;
    const now = new Date().toISOString();
    const existing = loadProjects().find((p) => p.id === activeProjectId);
    const updatedList = upsertProject({
      id: activeProjectId,
      name: existing?.name || analysis.projectTitle,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      requestText,
      categoryMode,
      manualCategory,
      analysis,
      brief,
      briefHistory,
      activityLog,
    });
    queueMicrotask(() => setProjects(updatedList));
  }, [
    hydrated,
    activeProjectId,
    requestText,
    categoryMode,
    manualCategory,
    analysis,
    brief,
    briefHistory,
    activityLog,
  ]);

  useEffect(() => {
    return () => {
      stageTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleUpdateBranding = useCallback((next: BrandSettings) => {
    setBranding(next);
    saveBranding(next);
  }, []);

  const scrollToWorkspace = useCallback((focusEditor = false) => {
    setView("home");
    window.setTimeout(() => {
      const el = document.getElementById("workspace");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (focusEditor) {
        window.setTimeout(() => textareaRef.current?.focus(), 320);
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
        "Please paste a client request (or upload a file) before continuing."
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
        const newProjId = generateId("proj");
        const initialLog: ClarificationEvent[] = [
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
        ];

        setActiveProjectId(newProjId);
        setAnalysis(result);
        setBrief(nextBrief);
        setBriefHistory([nextBrief]);
        setActiveModule("requirements");
        setActivityLog(initialLog);
        setIsAnalysing(false);
        window.scrollTo({ top: 0, behavior: "smooth" });

        notify(
          result.isDemo
            ? "Demo preview saved to Projects. Follow Steps 01 → 05."
            : "Project analysis saved! Follow Steps 01 → 05.",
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
            newStatus === "CONFIRMED" && !f.explanation.includes("Resolved via client clarification.")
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

  const handleBulkApplyClarifications = useCallback(
    (
      updates: Array<{ findingId: string; answer: string; status: FindingStatus }>
    ) => {
      if (!analysis || updates.length === 0) return;
      const updateMap = new Map(updates.map((u) => [u.findingId, u]));
      const now = new Date().toISOString();

      const updatedFindings: Finding[] = analysis.findings.map((f) => {
        const u = updateMap.get(f.id);
        if (!u) return f;
        return {
          ...f,
          status: u.status,
          clarificationAnswer: u.answer,
          clarificationUpdatedAt: now,
          sourceType: "Client Clarification",
          explanation:
            u.status === "CONFIRMED" && !f.explanation.includes("Resolved via client clarification.")
              ? `${f.explanation} Resolved via client clarification.`
              : f.explanation,
          whyClassified: `Updated to ${u.status} from matched/imported client reply.`,
        };
      });

      const events: ClarificationEvent[] = updates.map((u) => {
        const target = analysis.findings.find((f) => f.id === u.findingId);
        return {
          id: generateId("ev"),
          timestamp: now,
          findingId: u.findingId,
          findingTitle: target?.title || "Requirement",
          action: "reclassified",
          fromStatus: target?.status,
          toStatus: u.status,
          summary: `Applied client answer: "${u.answer.slice(0, 120)}${
            u.answer.length > 120 ? "…" : ""
          }" (${target?.status ?? "?"} → ${u.status}).`,
          sourceType: "Client Clarification",
        };
      });

      setAnalysis({ ...analysis, findings: updatedFindings });
      setActivityLog((prev) => [...events, ...prev]);
      notify(
        `Saved ${updates.length} clarification${updates.length === 1 ? "" : "s"}! Click Regenerate Brief to update Brief & Diff.`,
        "success"
      );
    },
    [analysis, notify]
  );

  const handleRegenerateBrief = useCallback(() => {
    if (!analysis) return;
    const prevVersion = brief?.version ?? 0;
    const nextVersion = prevVersion + 1;
    const updatedBrief = buildProjectBrief(analysis, prevVersion);
    setBrief(updatedBrief);
    setBriefHistory((prev) => [...prev.slice(-11), updatedBrief]);
    setActiveModule("brief");
    setActivityLog((prev) => [
      {
        id: generateId("ev"),
        timestamp: new Date().toISOString(),
        findingId: analysis.id,
        findingTitle: `Project Brief v${nextVersion}`,
        action: "brief_regenerated",
        summary: `Regenerated brief v${nextVersion} from current findings & client clarifications (diff available vs v${prevVersion}).`,
        sourceType: "Client Clarification",
      },
      ...prev,
    ]);
    notify(`Project Brief v${nextVersion} generated! Check Compare Versions for diffs.`, "success");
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

  /* Feature #6: Saved Projects Library handlers */
  const handleSaveCurrentProject = useCallback(() => {
    const id = activeProjectId || generateId("proj");
    const now = new Date().toISOString();
    const existing = projects.find((p) => p.id === id);
    const list = upsertProject({
      id,
      name:
        existing?.name ||
        analysis?.projectTitle ||
        requestText.trim().slice(0, 40) ||
        "Untitled Project",
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      requestText,
      categoryMode,
      manualCategory,
      analysis,
      brief,
      briefHistory,
      activityLog,
    });
    setActiveProjectId(id);
    setProjects(list);
    notify("Project saved locally.", "success");
  }, [
    activeProjectId,
    projects,
    analysis,
    requestText,
    categoryMode,
    manualCategory,
    brief,
    briefHistory,
    activityLog,
    notify,
  ]);

  const handleOpenProject = useCallback(
    (proj: SavedProject) => {
      setActiveProjectId(proj.id);
      setRequestText(proj.requestText);
      setCategoryMode(proj.categoryMode);
      setManualCategory(proj.manualCategory);
      setAnalysis(proj.analysis);
      setBrief(proj.brief);
      setBriefHistory(
        proj.briefHistory && proj.briefHistory.length > 0
          ? proj.briefHistory
          : proj.brief
            ? [proj.brief]
            : []
      );
      setActivityLog(proj.activityLog || []);
      setActiveModule("requirements");
      setView(proj.analysis && proj.brief ? "studio" : "home");
      window.scrollTo({ top: 0, behavior: "smooth" });
      notify(`Opened "${proj.name}".`, "info");
    },
    [notify]
  );

  const handleNewBlankProject = useCallback(() => {
    setActiveProjectId(null);
    setRequestText("");
    setCategoryMode("auto");
    setManualCategory(null);
    setAnalysis(null);
    setBrief(null);
    setBriefHistory([]);
    setActivityLog([]);
    setActiveModule("requirements");
    setView("home");
    window.setTimeout(() => {
      document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth" });
      textareaRef.current?.focus();
    }, 50);
  }, []);

  const handleRenameProject = useCallback(
    (id: string, newName: string) => {
      const target = projects.find((p) => p.id === id);
      if (!target) return;
      const list = upsertProject({
        ...target,
        name: newName,
        updatedAt: new Date().toISOString(),
      });
      setProjects(list);
      notify(`Renamed to "${newName}".`, "success");
    },
    [projects, notify]
  );

  const handleDeleteProject = useCallback(
    (id: string) => {
      const list = deleteProject(id);
      setProjects(list);
      if (activeProjectId === id) {
        setActiveProjectId(null);
      }
      notify("Project deleted from local library.", "info");
    },
    [activeProjectId, notify]
  );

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

      <SavedProjectsDrawer
        open={showProjectsDrawer}
        projects={projects}
        activeProjectId={activeProjectId}
        onClose={() => setShowProjectsDrawer(false)}
        onOpenProject={handleOpenProject}
        onNewProject={handleNewBlankProject}
        onSaveCurrent={handleSaveCurrentProject}
        onRenameProject={handleRenameProject}
        onDeleteProject={handleDeleteProject}
        canSaveCurrent={Boolean(requestText.trim() || analysis)}
      />

      {view === "home" ? (
        <>
          <Navbar
            onStartAnalysing={() => scrollToWorkspace(true)}
            onOpenProjects={() => setShowProjectsDrawer(true)}
            projectCount={projects.length}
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
              onNotify={notify}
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
        <div className="min-h-screen flex flex-col">
          <header
            className="sticky top-0 z-40 border-b border-[var(--br-border)] backdrop-blur-sm"
            style={{ backgroundColor: "var(--br-header-bg)" }}
          >
            <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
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

              <div className="flex items-center gap-2 shrink-0">
                {analysis && !isAnalysing && (
                  <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 bg-[var(--br-card)] border border-[var(--br-border)] text-xs font-medium text-[var(--br-ink-2)]">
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
                <button
                  type="button"
                  onClick={() => setShowProjectsDrawer(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--br-border)] bg-[var(--br-surface)] hover:bg-[var(--br-card)] text-xs font-semibold text-[var(--br-ink)] transition-colors cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-[var(--br-accent)]" />
                  <span className="hidden sm:inline">Projects</span>
                  {projects.length > 0 && (
                    <span className="px-1.5 py-0.5 bg-[var(--br-card)] text-[10px] font-bold tabular-nums">
                      {projects.length}
                    </span>
                  )}
                </button>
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
                    studioName={branding.studioName}
                    focusedFindingId={clarifyFocusId}
                    onSaveClarification={handleSaveClarification}
                    onBulkApplyClarifications={handleBulkApplyClarifications}
                    onRegenerateBrief={handleRegenerateBrief}
                    onNotify={notify}
                  />
                )}
                {activeModule === "brief" && (
                  <ProjectBriefEditor
                    analysis={analysis}
                    brief={brief}
                    briefHistory={briefHistory}
                    onUpdateBrief={setBrief}
                    onRegenerate={handleRegenerateBrief}
                    onNotify={notify}
                  />
                )}
                {activeModule === "export" && (
                  <OutputGenerator
                    analysis={analysis}
                    brief={brief}
                    branding={branding}
                    onUpdateBranding={handleUpdateBranding}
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
