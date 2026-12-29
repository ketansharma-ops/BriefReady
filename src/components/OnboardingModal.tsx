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
    desc: "Drop in an unstructured email, WhatsApp note, or rough message—no login required.",
  },
  {
    num: "02",
    icon: ScanSearch,
    title: "Review confirmed, unclear and missing requirements.",
    desc: "Every finding is strictly tied to exact source wording or flagged as unresolved.",
  },
  {
    num: "03",
    icon: FileCheck2,
    title: "Generate a professional brief and clarification questions.",
    desc: "Record client answers, edit the brief, and export for WhatsApp, email, PDF, or dev handoff.",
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
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6 bg-black/65 backdrop-blur-[2px]"
      onClick={onSkip}
    >
      <div
        className="w-full max-w-2xl bg-[var(--br-bg)] border border-[var(--br-border-strong)] shadow-2xl animate-br-fade-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] px-6 sm:px-8 pt-6 pb-7 relative">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <BrandMark inverted className="w-6 h-6" />
              <span className="label-meta text-[var(--br-accent)]">
                Guest Mode · Instant Access
              </span>
            </div>
            <button
              type="button"
              onClick={onSkip}
              aria-label="Close welcome dialog"
              className="text-[var(--br-dark-muted)] hover:text-white transition-colors p-1 -mr-1 br-focus cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <h2
            id="onboarding-title"
            className="font-display text-3xl sm:text-4xl leading-[1.1] tracking-[-0.025em]"
          >
            Welcome to <span className="text-[var(--br-accent)]">BriefReady.</span>
          </h2>
          <p className="mt-2.5 text-[var(--br-dark-muted)] text-base max-w-lg leading-relaxed">
            Turn unclear client requests into clear, actionable project briefs.
          </p>
        </div>

        <div className="h-[3px] bg-[var(--br-accent)]" />

        <div className="px-6 sm:px-8 py-6 sm:py-7">
          <div className="space-y-3.5">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="flex items-start gap-4 p-4 bg-[var(--br-surface)] border border-[var(--br-border)]"
                >
                  <div className="flex flex-col items-center shrink-0 w-9">
                    <span className="font-sans text-xs font-bold text-[var(--br-accent)] tabular-nums">
                      {step.num}
                    </span>
                    <Icon className="w-4 h-4 text-[var(--br-ink)] mt-1.5" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--br-ink)] text-[15px] leading-snug">
                      {step.title}
                    </p>
                    <p className="text-sm text-[var(--br-ink-2)] mt-1 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-[var(--br-border)] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
            <button
              type="button"
              onClick={onSkip}
              className="text-xs font-medium text-[var(--br-muted)] hover:text-[var(--br-ink)] transition-colors py-2 text-center sm:text-left br-focus cursor-pointer"
            >
              Skip introduction
            </button>
            <button
              type="button"
              onClick={onGetStarted}
              className="inline-flex items-center justify-center gap-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-white font-semibold text-sm px-6 py-3 transition-colors cursor-pointer br-focus"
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
