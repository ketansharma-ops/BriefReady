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
    desc: "Drop any raw client message—email, chat log, or bullet notes—into the workspace.",
  },
  {
    num: "02",
    title: "Analyse Requirements",
    desc: "A category-aware engine inspects requirements without forcing irrelevant features.",
  },
  {
    num: "03",
    title: "Classify Findings",
    desc: "Separate confirmed, unclear, and missing decisions—each tied to exact source quotes.",
  },
  {
    num: "04",
    title: "Resolve Questions",
    desc: "Record client answers, reclassify statuses, and track every change in history.",
  },
  {
    num: "05",
    title: "Generate Brief",
    desc: "Edit your structured brief and export for WhatsApp, email, PDF, or developer handoff.",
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
    desc: "Transform the exact same reviewed findings into WhatsApp messages, formal emails, downloadable PDF project briefs, and developer handoffs—with every TBC label preserved.",
  },
];

export function LandingSections({ onStartAnalysing }: LandingSectionsProps) {
  return (
    <>
      <section
        id="how-it-works"
        className="bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] border-b border-[var(--br-dark-border)] py-16 lg:py-24 bg-tech-grid-dark scroll-mt-16"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--br-dark-border)]">
            <div className="space-y-2.5">
              <span className="label-meta text-[var(--br-accent)]">
                Workflow · How It Works
              </span>
              <h2 className="font-display text-3xl sm:text-5xl leading-[1.08] text-[var(--br-dark-ink)]">
                Five steps from raw text
                <br />
                to verified scope.
              </h2>
            </div>
            <p className="text-[var(--br-dark-muted)] max-w-md text-sm sm:text-[15px] leading-relaxed">
              BriefReady is not a generic chatbot. It is a calm, structured
              document-review workflow built for real client engagements.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {WORKFLOW_STEPS.map((step, idx) => (
              <div
                key={step.num}
                className="relative bg-[var(--br-dark-surface)] border border-[var(--br-dark-border)] hover:border-[var(--br-accent)] p-5 flex flex-col justify-between transition-colors group"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-bold tabular-nums px-2 py-0.5 bg-[var(--br-accent)]/15 text-[var(--br-accent)]">
                      {step.num}
                    </span>
                    {idx < WORKFLOW_STEPS.length - 1 && (
                      <ArrowRight className="w-4 h-4 text-[#5C5852] group-hover:text-[var(--br-accent)] hidden lg:block transition-colors" />
                    )}
                  </div>
                  <h3 className="font-semibold text-[15px] text-[var(--br-dark-ink)] leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[var(--br-dark-muted)] mt-2 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                <div className="h-[2px] w-10 bg-[var(--br-dark-border)] group-hover:bg-[var(--br-accent)] mt-6 transition-colors" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="features"
        className="bg-[var(--br-peach)] text-[var(--br-ink)] border-b border-[var(--br-peach-border)] py-16 lg:py-24 scroll-mt-16"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[var(--br-peach-border)]">
            <div className="space-y-2.5">
              <span className="label-meta text-[var(--br-peach-ink)]">
                Differentiators · Core Features
              </span>
              <h2 className="font-display text-3xl sm:text-5xl leading-[1.08] text-[var(--br-ink)]">
                Engineered for evidence,
                <br />
                not guesswork.
              </h2>
            </div>
            <p className="text-[var(--br-ink-2)] max-w-md text-sm sm:text-[15px] leading-relaxed">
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
                  className="bg-[var(--br-surface)] border border-[var(--br-border)] p-6 sm:p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--br-border)]">
                      <span className="text-xs font-bold tabular-nums text-[var(--br-accent)]">
                        {feat.num}
                      </span>
                      <Icon className="w-5 h-5 text-[var(--br-ink)]" strokeWidth={1.75} />
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl leading-snug text-[var(--br-ink)]">
                      {feat.title}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-[var(--br-ink-2)] mt-3 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="about"
        className="bg-[var(--br-bg)] border-b border-[var(--br-border)] py-16 lg:py-20 bg-tech-dots scroll-mt-16"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-2.5">
              <span className="label-meta text-[var(--br-accent)]">
                About · The Rule
              </span>
              <h2 className="font-display text-3xl sm:text-5xl leading-[1.08] text-[var(--br-ink)]">
                Never invent
                <br />
                requirements.
              </h2>
            </div>
            <div className="lg:col-span-7 bg-[var(--br-surface)] border border-[var(--br-border)] p-6 sm:p-8 space-y-4">
              <p className="text-base sm:text-lg text-[var(--br-ink)] leading-relaxed font-medium">
                Most scope creep begins before a single line of code is written—when
                vague phrases like &ldquo;modern&rdquo;, &ldquo;simple&rdquo;, or
                &ldquo;ASAP&rdquo; are silently turned into assumptions.
              </p>
              <p className="text-sm sm:text-[15px] text-[var(--br-ink-2)] leading-relaxed">
                BriefReady was designed for freelancers, developers, designers, and
                small teams who want calm, commercial-grade clarity on day one. Your
                raw client message is treated as untrusted data, every quote is
                verified programmatically, and unresolved items remain visibly marked{" "}
                <span className="text-xs font-semibold bg-[var(--br-peach)] px-2 py-0.5 text-[var(--br-peach-ink)]">
                  To be confirmed
                </span>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] py-16 lg:py-24 border-b border-[var(--br-dark-border)]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="label-meta text-[var(--br-accent)]">
            Ready When Your Next Client Message Arrives
          </span>
          <h2 className="font-display text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.06] max-w-3xl mx-auto">
            Make every project start with{" "}
            <span className="text-[var(--br-accent)]">clarity.</span>
          </h2>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartAnalysing}
              className="inline-flex items-center gap-2.5 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-white font-semibold text-sm px-7 py-3.5 transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              Start Your First Analysis
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      <footer className="bg-[var(--br-dark-band)] text-[var(--br-dark-muted)] py-8">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandMark inverted className="w-6 h-6" />
            <span className="font-display text-base font-extrabold text-[var(--br-dark-ink)]">
              BriefReady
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
