"use client";

import React from "react";
import { ArrowDownRight, ArrowRight } from "lucide-react";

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
      className="relative border-b border-[var(--br-border)] bg-[var(--br-bg)] overflow-hidden"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center py-10 lg:py-14">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 bg-[var(--br-accent-soft)] text-[var(--br-accent)] border border-[var(--br-peach-border)] label-meta">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--br-accent)]" />
                Evidence-First Platform
              </span>
              <span className="text-xs text-[var(--br-muted)]">
                No login · Guest-first · Zero invented scope
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.8rem,5.8vw,4.6rem)] leading-[1.04] tracking-[-0.035em] text-[var(--br-ink)] font-extrabold">
              Clarity before
              <br />
              you <span className="text-[var(--br-accent)]">build.</span>
            </h1>

            <p className="text-base sm:text-[18px] text-[var(--br-ink-2)] max-w-[540px] leading-[1.65]">
              Turn unstructured client requests into evidence-backed project
              briefs. Know what&apos;s{" "}
              <strong className="font-semibold text-[var(--br-ink)]">confirmed</strong>
              , what&apos;s{" "}
              <strong className="font-semibold text-[var(--br-ink)]">unclear</strong>,
              and what needs a{" "}
              <strong className="font-semibold text-[var(--br-ink)]">decision</strong>.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onAnalyseClick}
                className="inline-flex items-center gap-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-white font-semibold text-sm px-6 py-3.5 transition-all hover:-translate-y-0.5 cursor-pointer br-focus"
              >
                Analyse Your Request
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onHowItWorksClick}
                className="inline-flex items-center gap-2 bg-[var(--br-surface)] hover:bg-[var(--br-card)] text-[var(--br-ink)] font-medium text-sm px-5 py-3.5 border border-[var(--br-border)] transition-colors cursor-pointer br-focus"
              >
                See How It Works
                <ArrowDownRight className="w-4 h-4 text-[var(--br-muted)]" />
              </button>
            </div>
          </div>

          {/* Calm editorial evidence diagram */}
          <div className="lg:col-span-5 relative">
            <div className="relative bg-tech-grid border border-[var(--br-border)] bg-[var(--br-card)]/65 p-5">
              <div className="flex items-center justify-between border-b border-[var(--br-border)] pb-3 mb-4">
                <span className="label-meta text-[var(--br-ink-2)]">
                  Fig 01 — Evidence Mapping
                </span>
                <span className="text-[11px] font-semibold text-[var(--br-accent)]">
                  Never invent
                </span>
              </div>

              <div className="grid grid-cols-12 gap-3 items-center">
                {/* Raw message column */}
                <div className="col-span-5 border border-[var(--br-border)] bg-[var(--br-surface)] overflow-hidden">
                  <div className="bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] px-3 py-1.5 text-[10px] font-semibold tracking-[0.06em] uppercase">
                    Raw Message
                  </div>
                  <div className="p-3 space-y-2.5 text-[11px] leading-[1.55] text-[var(--br-ink-2)]">
                    <p>
                      &ldquo;I need a{" "}
                      <span className="br-mark-unclear">modern</span> website with
                      a <span className="br-mark-confirmed">contact form</span>,
                      completed{" "}
                      <span className="br-mark-unclear">ASAP</span>.&rdquo;
                    </p>
                    <span className="inline-block px-2 py-0.5 bg-[var(--br-card)] text-[10px] font-semibold text-[var(--br-muted)] uppercase tracking-[0.05em]">
                      Source
                    </span>
                  </div>
                </div>

                {/* Output cards column */}
                <div className="col-span-7 space-y-2.5">
                  <div className="bg-[var(--br-surface)] border border-[var(--br-border)] border-l-[3px] border-l-[var(--br-accent)] px-3 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--br-accent)]">
                      01 · Confirmed
                    </p>
                    <p className="text-xs font-semibold text-[var(--br-ink)] mt-0.5">
                      Contact Form
                    </p>
                    <p className="text-[10px] text-[var(--br-muted)]">
                      Quote verified verbatim
                    </p>
                  </div>

                  <div className="bg-[var(--br-peach)] border border-[var(--br-peach-border)] border-l-[3px] border-l-[var(--br-peach-ink)] px-3 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--br-peach-ink)]">
                      02 · Unclear
                    </p>
                    <p className="text-xs font-semibold text-[var(--br-ink)] mt-0.5">
                      &ldquo;Modern &amp; ASAP&rdquo;
                    </p>
                    <p className="text-[10px] text-[var(--br-ink-2)]">
                      To be confirmed
                    </p>
                  </div>

                  <div className="bg-[var(--br-dark-band)] border border-[var(--br-dark-border)] px-3 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--br-accent)]">
                      03 · Missing
                    </p>
                    <p className="text-xs font-semibold text-[var(--br-dark-ink)] mt-0.5">
                      Hosting &amp; Page Count
                    </p>
                    <p className="text-[10px] text-[var(--br-dark-muted)]">
                      Not specified in request
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 mt-4 border-t border-[var(--br-border)] text-[11px] text-[var(--br-muted)]">
                <span>3-state classification</span>
                <span className="font-medium text-[var(--br-ink)]">
                  Verified traceability
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
