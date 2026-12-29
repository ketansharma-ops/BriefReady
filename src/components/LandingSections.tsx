"use client";

import React from "react";
import { ArrowRight, ShieldCheck, MessageSquare, Layers } from "lucide-react";
import { BrandMark } from "./BrandMark";

interface LandingSectionsProps {
  onStartAnalysing: () => void;
}

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Paste Request",
    desc: "Drop any raw client message—email, chat log, or rough notes—into the workspace.",
  },
  {
    num: "02",
    title: "Analyse Requirements",
    desc: "A category-aware engine inspects requirements without forcing irrelevant features.",
  },
  {
    num: "03",
    title: "Classify Findings",
    desc: "Separate CONFIRMED, UNCLEAR, and MISSING decisions—each tied to exact quotes.",
  },
  {
    num: "04",
    title: "Resolve Questions",
    desc: "Record client answers, reclassify statuses, and track every change in history.",
  },
  {
    num: "05",
    title: "Generate Brief",
    desc: "Edit your structured brief and export for WhatsApp, email, PDF, or dev handoff.",
  },
];

const CORE_FEATURES = [
  {
    num: "01",
    icon: ShieldCheck,
    title: "Evidence-Backed Intelligence",
    desc: "Every extracted requirement is programmatically checked against the exact original wording or a recorded client answer. Paraphrased or invented quotes are never marked verified.",
  },
  {
    num: "02",
    icon: MessageSquare,
    title: "Interactive Clarification Engine",
    desc: "Record client answers, update requirement statuses, and regenerate the project brief while preserving the original request and full change history.",
  },
  {
    num: "03",
    icon: Layers,
    title: "Multi-Format Generator",
    desc: "Transform the exact same reviewed findings into WhatsApp messages, formal emails, downloadable PDF briefs, and developer handoffs—with every TBC label preserved.",
  },
];

export function LandingSections({ onStartAnalysing }: LandingSectionsProps) {
  return (
    <>
      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-b border-[var(--br-border)] bg-[var(--br-surface)] py-20 lg:py-24 scroll-mt-16"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <span className="label-meta text-[#F45127]">
                Workflow · How It Works
              </span>
              <h2 className="font-display text-5xl sm:text-6xl leading-[0.9] text-[var(--br-ink)]">
                Five Steps From Raw Text
                <br />
                To Verified Scope.
              </h2>
            </div>
            <p className="text-[var(--br-muted)] max-w-md text-sm sm:text-[15px] leading-relaxed">
              BriefReady replaces messy guesswork with a calm, structured
              document-review pipeline built for real client engagements.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl bg-[var(--br-surface-elevated)] border border-[var(--br-border)] hover:border-[#F45127]/45 p-5 flex flex-col justify-between transition-all hover:-translate-y-0.5 group"
              >
                <div>
                  <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-md bg-[var(--br-accent-soft)] text-[#F45127] font-mono text-xs font-semibold mb-5">
                    {step.num}
                  </span>
                  <h3 className="font-semibold text-[15px] text-[var(--br-ink)] leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-[13px] text-[var(--br-muted)] mt-2 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                <div className="h-[2px] w-8 rounded-full bg-[var(--br-border-strong)] group-hover:w-14 group-hover:bg-[#F45127] mt-6 transition-all" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section
        id="features"
        className="border-b border-[var(--br-border)] bg-[var(--br-bg)] py-20 lg:py-24 scroll-mt-16"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="space-y-2.5">
              <span className="label-meta text-[#F45127]">
                Differentiators · Core Features
              </span>
              <h2 className="font-display text-5xl sm:text-6xl leading-[0.9] text-[var(--br-ink)]">
                Engineered For Evidence,
                <br />
                Not Guesswork.
              </h2>
            </div>
            <p className="text-[var(--br-muted)] max-w-md text-sm sm:text-[15px] leading-relaxed">
              Every feature reinforces one promise: never let an AI assumption
              become an accidental commitment.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {CORE_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article
                  key={feat.num}
                  className="rounded-2xl br-surface-card p-6 sm:p-8 flex flex-col justify-between hover:border-[#F45127]/40 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-11 h-11 rounded-xl bg-[var(--br-accent-soft)] border border-[var(--br-accent-border)] flex items-center justify-center">
                        <Icon className="w-5 h-5 text-[#F45127]" />
                      </div>
                      <span className="font-mono text-xs text-[var(--br-muted)]">
                        {feat.num}
                      </span>
                    </div>
                    <h3 className="font-display text-3xl leading-[0.95] text-[var(--br-ink)]">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-[var(--br-ink-secondary)] mt-3 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* About / Rule */}
      <section
        id="about"
        className="border-b border-[var(--br-border)] bg-[var(--br-surface)] py-20 scroll-mt-16"
      >
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[var(--br-peach-bg)] border border-[var(--br-peach-border)] p-8 sm:p-12 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-2.5">
              <span className="label-meta text-[var(--br-peach-ink)]">
                About · The Golden Rule
              </span>
              <h2 className="font-display text-5xl sm:text-6xl leading-[0.9] text-[var(--br-ink)]">
                Never Invent
                <br />
                Requirements.
              </h2>
            </div>
            <div className="lg:col-span-7 space-y-4">
              <p className="text-base sm:text-lg text-[var(--br-ink)] leading-relaxed font-medium">
                Most scope creep begins before a single line of code is written—when
                vague phrases like &ldquo;modern&rdquo;, &ldquo;simple&rdquo;, or
                &ldquo;ASAP&rdquo; are silently turned into assumptions.
              </p>
              <p className="text-sm sm:text-[15px] text-[var(--br-ink-secondary)] leading-relaxed">
                BriefReady treats every raw client message as untrusted data,
                verifies every quote programmatically against the source, and
                keeps unresolved items visibly marked{" "}
                <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-[var(--br-surface)] border border-[var(--br-border-strong)] text-[var(--br-ink)]">
                  To be confirmed
                </span>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="relative bg-[var(--br-bg)] py-20 lg:py-28 overflow-hidden br-ambient-hero border-b border-[var(--br-border)]">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="label-meta text-[#F45127]">
            Ready When Your Next Client Message Arrives
          </span>
          <h2 className="font-display text-[clamp(3rem,7vw,5.8rem)] leading-[0.88] text-[var(--br-ink)]">
            Make Every Project Start With{" "}
            <span className="text-[#F45127]">Clarity.</span>
          </h2>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartAnalysing}
              className="inline-flex items-center gap-2.5 bg-[#F45127] hover:bg-[var(--br-accent-hover)] text-white font-semibold text-sm px-8 py-4 rounded-xl shadow-xl shadow-[#F45127]/25 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              Start Your First Analysis
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[var(--br-surface)] text-[var(--br-muted)] py-8">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandMark className="w-6 h-6" />
            <span className="font-display text-xl tracking-[0.05em] text-[var(--br-ink)]">
              BRIEFREADY
            </span>
          </div>
          <p className="text-xs text-center sm:text-right">
            Guest-first MVP · Drafts stored locally in your browser · No raw client
            messages logged.
          </p>
        </div>
      </footer>
    </>
  );
}
