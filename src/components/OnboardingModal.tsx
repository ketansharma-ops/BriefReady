"use client";

import React, { useEffect } from "react";
import { ArrowRight, X, FileText, ScanSearch, FileCheck2 } from "lucide-react";
import { BrandMark } from "./BrandMark";

interface OnboardingModalProps {
  open: boolean;
  onGetStarted: () => void;
  onSkip: () => void;
}

const STEPS = [
  {
    num: "01",
    icon: FileText,
    title: "Paste a client request.",
    desc: "Drop in an email, WhatsApp message, or rough notes—no login required.",
  },
  {
    num: "02",
    icon: ScanSearch,
    title: "Review confirmed, unclear and missing requirements.",
    desc: "Every finding is strictly tied to exact source wording or marked unresolved.",
  },
  {
    num: "03",
    icon: FileCheck2,
    title: "Generate a professional brief and clarification questions.",
    desc: "Record client answers, edit the brief, and export in four ready formats.",
  },
];

export function OnboardingModal({
  open,
  onGetStarted,
  onSkip,
}: OnboardingModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSkip();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onSkip]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-black/75 backdrop-blur-md"
      onClick={onSkip}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-[var(--br-surface)] border border-[var(--br-border-strong)] shadow-2xl animate-br-fade-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient header */}
        <div className="relative px-6 sm:px-8 pt-7 pb-6 border-b border-[var(--br-border)] bg-gradient-to-br from-[#F45127]/12 via-transparent to-transparent">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <BrandMark className="w-7 h-7" />
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--br-accent-soft)] border border-[var(--br-accent-border)] label-meta text-[#F45127]">
                Guest Workspace
              </span>
            </div>
            <button
              type="button"
              onClick={onSkip}
              aria-label="Close welcome dialog"
              className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[var(--br-muted)] hover:text-[var(--br-ink)] hover:bg-[var(--br-surface-hover)] transition-colors cursor-pointer br-focus"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h2
            id="onboarding-title"
            className="font-display text-5xl sm:text-[56px] leading-[0.9] text-[var(--br-ink)]"
          >
            Welcome to <span className="text-[#F45127]">BriefReady.</span>
          </h2>
          <p className="mt-2.5 text-[var(--br-ink-secondary)] text-[15px] sm:text-base leading-relaxed">
            Turn unclear client requests into clear, actionable project briefs.
          </p>
        </div>

        {/* Steps */}
        <div className="px-6 sm:px-8 py-6 space-y-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="flex items-start gap-4 p-4 rounded-xl bg-[var(--br-surface-elevated)] border border-[var(--br-border)]"
              >
                <div className="w-10 h-10 rounded-lg bg-[var(--br-accent-soft)] border border-[var(--br-accent-border)] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#F45127]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#F45127]">
                      {step.num}
                    </span>
                    <p className="font-semibold text-[var(--br-ink)] text-sm sm:text-[15px] leading-snug">
                      {step.title}
                    </p>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--br-muted)] mt-1 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}

          <div className="pt-4 mt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
            <button
              type="button"
              onClick={onSkip}
              className="text-xs font-medium text-[var(--br-muted)] hover:text-[var(--br-ink)] transition-colors py-2 cursor-pointer br-focus"
            >
              Skip introduction
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-2 bg-[#F45127] hover:bg-[var(--br-accent-hover)] text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-lg shadow-[#F45127]/25 transition-all hover:-translate-y-0.5 cursor-pointer br-focus"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
