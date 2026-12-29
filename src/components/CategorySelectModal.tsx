"use client";

import React, { useEffect, useMemo } from "react";
import {
  ArrowRight,
  X,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  Info,
} from "lucide-react";
import { CATEGORY_CONFIGS, detectProjectCategory } from "@/lib/categories";
import type { AnalysisApiStatus, ProjectCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CategorySelectModalProps {
  open: boolean;
  requestText: string;
  categoryMode: "auto" | "manual";
  onChangeCategoryMode: (mode: "auto" | "manual") => void;
  manualCategory: ProjectCategory | null;
  onChangeManualCategory: (cat: ProjectCategory) => void;
  useDemoMode: boolean;
  onChangeUseDemoMode: (v: boolean) => void;
  apiStatus: AnalysisApiStatus | null;
  onConfirm: () => void;
  onClose: () => void;
}

export function CategorySelectModal({
  open,
  requestText,
  categoryMode,
  onChangeCategoryMode,
  manualCategory,
  onChangeManualCategory,
  useDemoMode,
  onChangeUseDemoMode,
  apiStatus,
  onConfirm,
  onClose,
}: CategorySelectModalProps) {
  const autoDetect = useMemo(
    () => detectProjectCategory(requestText),
    [requestText]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const liveAvailable = Boolean(apiStatus?.liveAvailable);
  const canConfirm = categoryMode === "auto" || Boolean(manualCategory);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[var(--br-bg)] border border-[var(--br-border-strong)] shadow-2xl animate-br-fade-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] px-6 py-5 flex items-start justify-between gap-4 border-b-2 border-[var(--br-accent)]">
          <div className="space-y-1">
            <span className="label-meta text-[var(--br-accent)]">
              Before We Analyse
            </span>
            <h2
              id="category-modal-title"
              className="font-display text-2xl leading-tight text-white"
            >
              Confirm project type &amp; engine
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup popup"
            className="p-1.5 text-[var(--br-dark-muted)] hover:text-white border border-[var(--br-dark-border)] hover:border-[var(--br-accent)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* Request snippet */}
          <div className="p-3 bg-[var(--br-card)] border border-[var(--br-border)]">
            <span className="label-meta text-[var(--br-muted)] block mb-1">
              Your Request ({requestText.trim().length} chars)
            </span>
            <p className="text-xs text-[var(--br-ink-2)] line-clamp-2 leading-relaxed">
              &ldquo;{requestText.trim()}&rdquo;
            </p>
          </div>

          {/* Category Mode */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[var(--br-accent)]" />
                <span className="text-sm font-semibold text-[var(--br-ink)]">
                  Project Category
                </span>
              </div>
              <div className="inline-flex border border-[var(--br-border)] bg-[var(--br-card)] p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeCategoryMode("auto")}
                  className={cn(
                    "px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                    categoryMode === "auto"
                      ? "bg-[var(--br-dark-band)] text-[var(--br-dark-ink)]"
                      : "text-[var(--br-muted)] hover:text-[var(--br-ink)]"
                  )}
                >
                  Auto Detect
                </button>
                <button
                  type="button"
                  onClick={() => onChangeCategoryMode("manual")}
                  className={cn(
                    "px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
                    categoryMode === "manual"
                      ? "bg-[var(--br-dark-band)] text-[var(--br-dark-ink)]"
                      : "text-[var(--br-muted)] hover:text-[var(--br-ink)]"
                  )}
                >
                  Choose Manually
                </button>
              </div>
            </div>

            {categoryMode === "auto" ? (
              autoDetect.ambiguous ? (
                <div className="p-4 bg-[var(--br-peach)] border border-[var(--br-peach-border)] space-y-2.5">
                  <div className="flex items-center gap-2 text-[var(--br-peach-ink)]">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span className="text-xs font-semibold uppercase tracking-[0.05em]">
                      Uncertain — Please pick a category
                    </span>
                  </div>
                  <p className="text-sm text-[var(--br-ink)] leading-snug">
                    {autoDetect.reason}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {autoDetect.suggestedCategory && (
                      <button
                        type="button"
                        onClick={() => {
                          onChangeManualCategory(autoDetect.suggestedCategory!);
                          onChangeCategoryMode("manual");
                        }}
                        className="px-3 py-1.5 bg-[var(--br-accent)] text-white text-xs font-semibold cursor-pointer"
                      >
                        {autoDetect.suggestedCategory}
                      </button>
                    )}
                    {autoDetect.runnerUp && (
                      <button
                        type="button"
                        onClick={() => {
                          onChangeManualCategory(autoDetect.runnerUp!);
                          onChangeCategoryMode("manual");
                        }}
                        className="px-3 py-1.5 bg-[var(--br-surface)] text-[var(--br-ink)] border border-[var(--br-border-strong)] text-xs font-semibold cursor-pointer"
                      >
                        {autoDetect.runnerUp}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onChangeCategoryMode("manual")}
                      className="px-2 py-1.5 text-xs font-medium underline text-[var(--br-peach-ink)] cursor-pointer"
                    >
                      See all 9
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-[var(--br-surface)] border border-[var(--br-border)] space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="label-meta text-[var(--br-accent)]">
                        Detected · {autoDetect.confidence} confidence
                      </span>
                      <p className="font-display text-xl text-[var(--br-ink)] mt-0.5">
                        {autoDetect.suggestedCategory}
                      </p>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-[var(--br-accent)] shrink-0" />
                  </div>
                  <p className="text-xs text-[var(--br-ink-2)]">
                    {autoDetect.reason}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {autoDetect.signals.map((sig) => (
                      <span
                        key={sig}
                        className="px-2 py-0.5 bg-[var(--br-card)] border border-[var(--br-border)] text-[11px] font-medium text-[var(--br-ink)]"
                      >
                        {sig}
                      </span>
                    ))}
                  </div>
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CATEGORY_CONFIGS.map((cat) => {
                  const active = manualCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => onChangeManualCategory(cat.id)}
                      className={cn(
                        "text-left px-3 py-2.5 border transition-colors cursor-pointer flex items-center justify-between gap-2",
                        active
                          ? "bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] border-[var(--br-dark-band)]"
                          : "bg-[var(--br-surface)] text-[var(--br-ink)] border-[var(--br-border)] hover:border-[var(--br-border-strong)]"
                      )}
                    >
                      <span className="text-xs font-semibold">{cat.id}</span>
                      {active && (
                        <span className="w-2 h-2 rounded-full bg-[var(--br-accent)] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Analysis Engine Mode */}
          <div className="space-y-2.5 pt-2 border-t border-[var(--br-border)]">
            <span className="text-sm font-semibold text-[var(--br-ink)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--br-accent)]" />
              Analysis Engine
            </span>
            {liveAvailable ? (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onChangeUseDemoMode(false)}
                  className={cn(
                    "p-3 border text-left transition-colors cursor-pointer",
                    !useDemoMode
                      ? "bg-[var(--br-accent-soft)] border-[var(--br-accent)] text-[var(--br-ink)]"
                      : "bg-[var(--br-surface)] border-[var(--br-border)] text-[var(--br-ink-2)] hover:border-[var(--br-border-strong)]"
                  )}
                >
                  <p className="text-xs font-semibold">
                    Live AI ({apiStatus?.provider === "gemini" ? "Gemini" : "OpenAI"})
                  </p>
                  <p className="text-[11px] text-[var(--br-muted)] mt-0.5">
                    Real model analysis &amp; verification
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onChangeUseDemoMode(true)}
                  className={cn(
                    "p-3 border text-left transition-colors cursor-pointer",
                    useDemoMode
                      ? "bg-[var(--br-peach)] border-[var(--br-peach-border)] text-[var(--br-ink)]"
                      : "bg-[var(--br-surface)] border-[var(--br-border)] text-[var(--br-ink-2)] hover:border-[var(--br-border-strong)]"
                  )}
                >
                  <p className="text-xs font-semibold">Demo Preview</p>
                  <p className="text-[11px] text-[var(--br-muted)] mt-0.5">
                    Instant local preview (no API call)
                  </p>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-3 py-2.5 bg-[var(--br-peach)] border border-[var(--br-peach-border)] text-xs text-[var(--br-peach-ink)]">
                <Info className="w-3.5 h-3.5 shrink-0" />
                No live API key configured — analysis will run in clearly labelled Demo Mode.
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--br-border)]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-[var(--br-muted)] hover:text-[var(--br-ink)] transition-colors cursor-pointer"
            >
              Back to edit message
            </button>
            <button
              type="button"
              disabled={!canConfirm}
              onClick={onConfirm}
              className="inline-flex items-center justify-center gap-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] disabled:opacity-40 text-white font-semibold text-sm px-6 py-3 transition-colors cursor-pointer"
            >
              Start Guided Analysis
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
