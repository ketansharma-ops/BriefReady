"use client";

import React from "react";
import {
  ArrowDownRight,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

interface HeroSectionProps {
  onAnalyseClick: () => void;
  onHowItWorksClick: () => void;
}

export function HeroSection({
  onAnalyseClick,
  onHowItWorksClick,
}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="relative br-ambient-hero border-b border-[var(--br-border)] overflow-hidden"
    >
      {/* Delicate fading grid layer */}
      <div className="pointer-events-none absolute inset-0 br-subtle-grid opacity-55" />

      <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left editorial headline */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[var(--br-surface-elevated)] border border-[var(--br-border)]">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#F45127]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Evidence-First
              </span>
              <span className="w-px h-3 bg-[var(--br-border-strong)]" />
              <span className="text-[11px] text-[var(--br-muted)]">
                Guest-first · Zero hallucinated scope
              </span>
            </div>

            <h1 className="font-display text-[clamp(3.8rem,8.2vw,6.8rem)] leading-[0.86] tracking-[0.005em] text-[var(--br-ink)] uppercase">
              Clarity
              <br />
              Before You{" "}
              <span className="text-[#F45127] relative">Build.</span>
            </h1>

            <p className="text-base sm:text-[18px] text-[var(--br-ink-secondary)] max-w-[540px] leading-relaxed">
              Transform unstructured client messages into evidence-backed project
              briefs. Know exactly what&apos;s{" "}
              <span className="text-[var(--br-ink)] font-medium">confirmed</span>
              , what&apos;s{" "}
              <span className="text-[var(--br-ink)] font-medium">unclear</span>,
              and what still needs a{" "}
              <span className="text-[var(--br-ink)] font-medium">decision</span>.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onAnalyseClick}
                className="inline-flex items-center gap-2.5 bg-[#F45127] hover:bg-[var(--br-accent-hover)] text-white font-semibold text-sm px-6 py-3.5 rounded-xl shadow-lg shadow-[#F45127]/25 transition-all hover:-translate-y-0.5 cursor-pointer br-focus"
              >
                Analyse Your Request
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onHowItWorksClick}
                className="inline-flex items-center gap-2 bg-[var(--br-surface-elevated)] hover:bg-[var(--br-surface-hover)] text-[var(--br-ink)] font-medium text-sm px-5 py-3.5 rounded-xl border border-[var(--br-border-strong)] transition-colors cursor-pointer br-focus"
              >
                See How It Works
                <ArrowDownRight className="w-4 h-4 text-[var(--br-muted)]" />
              </button>
            </div>
          </div>

          {/* Right refined SaaS blueprint preview card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl br-surface-card p-5 space-y-4 relative overflow-hidden">
              <div className="pointer-events-none absolute -top-20 -right-20 w-44 h-44 rounded-full bg-[#F45127]/15 blur-3xl" />

              {/* Window header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-[var(--br-border)]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#F45127]" />
                  <span className="label-meta text-[var(--br-ink-secondary)]">
                    Live Evidence Mapping
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[var(--br-accent-soft)] text-[#F45127] font-mono text-[10px] font-medium">
                  Rule: Never Invent
                </span>
              </div>

              {/* Raw message excerpt */}
              <div className="rounded-xl bg-[var(--br-surface-sunken)] border border-[var(--br-border)] p-3.5">
                <p className="label-meta text-[var(--br-muted)] mb-1.5">
                  Client Message
                </p>
                <p className="text-xs sm:text-[13px] text-[var(--br-ink-secondary)] leading-relaxed">
                  &ldquo;I need a{" "}
                  <mark className="br-mark-unclear">modern website</mark> with a
                  homepage and{" "}
                  <mark className="br-mark-confirmed">contact form</mark>, ready{" "}
                  <mark className="br-mark-unclear">ASAP</mark>.&rdquo;
                </p>
              </div>

              {/* 3 classification rows */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--br-surface-elevated)] border border-[var(--br-border)]">
                  <div className="w-8 h-8 rounded-lg bg-[var(--br-accent-soft)] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-[#F45127]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--br-ink)]">
                        Contact Form
                      </span>
                      <span className="font-mono text-[10px] text-[#F45127] font-semibold">
                        CONFIRMED
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--br-muted)] truncate">
                      Verified verbatim quote from source
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--br-peach-bg)] border border-[var(--br-peach-border)]">
                  <div className="w-8 h-8 rounded-lg bg-black/15 flex items-center justify-center shrink-0">
                    <HelpCircle className="w-4 h-4 text-[var(--br-peach-ink)]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--br-ink)]">
                        &ldquo;Modern&rdquo; &amp; &ldquo;ASAP&rdquo;
                      </span>
                      <span className="font-mono text-[10px] text-[var(--br-peach-ink)] font-semibold">
                        UNCLEAR
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--br-ink-secondary)] opacity-80 truncate">
                      Needs measurable definition · To be confirmed
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--br-surface-elevated)] border border-dashed border-[var(--br-border-strong)]">
                  <div className="w-8 h-8 rounded-lg bg-[var(--br-surface-hover)] flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-4 h-4 text-[var(--br-ink-secondary)]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--br-ink)]">
                        Hosting &amp; Page Count
                      </span>
                      <span className="font-mono text-[10px] text-[var(--br-muted)] font-semibold">
                        MISSING
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--br-muted)] truncate">
                      Not specified in original request
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
