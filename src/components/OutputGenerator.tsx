"use client";

import React, { useMemo, useState } from "react";
import {
  MessageCircle,
  Mail,
  FileDown,
  Terminal,
  Copy,
  Download,
  RotateCcw,
} from "lucide-react";
import {
  generateDeveloperHandoff,
  generateFormalEmail,
  generateWhatsAppMessage,
} from "@/lib/formatters";
import { exportProjectBriefPdf } from "@/lib/pdf-export";
import type { AnalysisResult, ProjectBrief } from "@/lib/types";
import {
  cn,
  copyToClipboard,
  downloadTextFile,
  slugifyFilename,
} from "@/lib/utils";

type OutputFormatId = "whatsapp" | "email" | "pdf" | "handoff";

interface OutputGeneratorProps {
  analysis: AnalysisResult;
  brief: ProjectBrief;
  onNotify: (msg: string, tone?: "success" | "info" | "error") => void;
}

const FORMAT_META: Array<{
  id: OutputFormatId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: "whatsapp",
    label: "WhatsApp Message",
    subtitle: "Friendly, concise clarification note",
    icon: MessageCircle,
  },
  {
    id: "email",
    label: "Formal Email",
    subtitle: "Subject line + prioritised questions",
    icon: Mail,
  },
  {
    id: "pdf",
    label: "PDF Project Brief",
    subtitle: "Downloadable formatted document",
    icon: FileDown,
  },
  {
    id: "handoff",
    label: "Developer Handoff",
    subtitle: "Structured tasks & blockers",
    icon: Terminal,
  },
];

export function OutputGenerator({
  analysis,
  brief,
  onNotify,
}: OutputGeneratorProps) {
  const [activeFormat, setActiveFormat] = useState<OutputFormatId>("whatsapp");
  const [exportingPdf, setExportingPdf] = useState(false);
  const versionKey = `${analysis.id}:${brief.version}`;
  const [overrideState, setOverrideState] = useState<{
    key: string;
    values: Partial<Record<OutputFormatId, string>>;
  }>({ key: versionKey, values: {} });

  const overrides = useMemo(
    () => (overrideState.key === versionKey ? overrideState.values : {}),
    [overrideState, versionKey]
  );

  const generated = useMemo(
    () => ({
      whatsapp: generateWhatsAppMessage(analysis),
      email: generateFormalEmail(analysis),
      handoff: generateDeveloperHandoff(analysis, brief),
    }),
    [analysis, brief]
  );

  const currentText =
    activeFormat === "pdf"
      ? ""
      : overrides[activeFormat] ?? generated[activeFormat];

  const handleCopy = async () => {
    if (activeFormat === "pdf") return;
    const ok = await copyToClipboard(currentText);
    onNotify(
      ok
        ? `${FORMAT_META.find((m) => m.id === activeFormat)?.label} copied!`
        : "Unable to copy content.",
      ok ? "success" : "error"
    );
  };

  const handleDownloadText = () => {
    if (activeFormat === "pdf") return;
    const slug = slugifyFilename(brief.projectTitle);
    const ext = activeFormat === "handoff" ? "md" : "txt";
    downloadTextFile(`briefready-${slug}-${activeFormat}.${ext}`, currentText);
    onNotify(`Downloaded ${activeFormat.toUpperCase()} file.`, "success");
  };

  const handleDownloadPdf = async () => {
    setExportingPdf(true);
    try {
      await exportProjectBriefPdf(analysis, brief);
      onNotify("PDF project brief downloaded!", "success");
    } catch {
      onNotify("Failed to generate PDF. Please try again.", "error");
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="label-meta text-[#F45127]">
          Multi-Format Output Generator
        </span>
        <h3 className="font-display text-4xl sm:text-5xl leading-[0.9] text-[var(--br-ink)] mt-1">
          One Source. Four Ready Formats.
        </h3>
        <p className="text-sm text-[var(--br-muted)] mt-1.5">
          Preview and edit before copying or downloading. Every format preserves{" "}
          <strong className="text-[var(--br-ink)]">&ldquo;To be confirmed&rdquo;</strong>{" "}
          labels.
        </p>
      </div>

      {/* 4 Format Selector Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {FORMAT_META.map((fmt) => {
          const Icon = fmt.icon;
          const active = activeFormat === fmt.id;
          return (
            <button
              key={fmt.id}
              type="button"
              onClick={() => setActiveFormat(fmt.id)}
              className={cn(
                "text-left p-4 rounded-2xl border transition-all cursor-pointer",
                active
                  ? "bg-[#F45127] text-white border-[#F45127] shadow-lg shadow-[#F45127]/20"
                  : "bg-[var(--br-surface-elevated)] text-[var(--br-ink)] border-[var(--br-border)] hover:border-[var(--br-border-strong)]"
              )}
            >
              <Icon
                className={cn(
                  "w-5 h-5 mb-2.5",
                  active ? "text-white" : "text-[#F45127]"
                )}
              />
              <p className="font-semibold text-sm leading-tight">{fmt.label}</p>
              <p
                className={cn(
                  "text-xs mt-1",
                  active ? "text-white/85" : "text-[var(--br-muted)]"
                )}
              >
                {fmt.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {activeFormat === "pdf" ? (
        <div className="rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] p-6 sm:p-8">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Editorial PDF Sheet Preview */}
            <div className="lg:col-span-7 rounded-xl border border-[var(--br-border-strong)] bg-white text-[#171717] shadow-2xl overflow-hidden">
              <div className="bg-[#151515] text-[#F3F1EC] p-5 border-b-4 border-[#F45127]">
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#F45127]">
                  BriefReady · Project Brief PDF Preview
                </span>
                <h4 className="font-display text-3xl leading-none mt-2">
                  {brief.projectTitle}
                </h4>
                <p className="text-xs text-[#B5B0A8] mt-2 font-mono">
                  {brief.category} · Version {brief.version}
                </p>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[#F45127] text-white p-2.5 rounded-lg">
                    <span className="font-mono text-[9px] uppercase">Confirmed</span>
                    <p className="font-display text-3xl leading-none mt-0.5">
                      {analysis.findings.filter((f) => f.status === "CONFIRMED").length}
                    </p>
                  </div>
                  <div className="bg-[#F8D9CC] text-[#171717] p-2.5 rounded-lg">
                    <span className="font-mono text-[9px] uppercase">Unclear</span>
                    <p className="font-display text-3xl leading-none mt-0.5">
                      {analysis.findings.filter((f) => f.status === "UNCLEAR").length}
                    </p>
                  </div>
                  <div className="bg-[#151515] text-[#F3F1EC] p-2.5 rounded-lg">
                    <span className="font-mono text-[9px] uppercase text-[#F45127]">
                      Missing
                    </span>
                    <p className="font-display text-3xl leading-none mt-0.5">
                      {analysis.findings.filter((f) => f.status === "MISSING").length}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs text-[#403D39]">
                  {brief.sections.slice(0, 5).map((s) => (
                    <div key={s.id} className="border-t border-[#E8E6E1] pt-2">
                      <p className="font-mono font-semibold text-[#171717]">
                        {s.number}. {s.title.toUpperCase()}
                      </p>
                      <p className="text-[#57534E] line-clamp-1 mt-0.5">
                        {s.items.find((i) => !i.removed)?.text || "To be confirmed."}
                      </p>
                    </div>
                  ))}
                  <p className="font-mono text-[10px] text-[#77736E] pt-1">
                    + {Math.max(0, brief.sections.length - 5)} more structured sections included in full PDF
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div>
                <h4 className="font-display text-3xl leading-none text-[var(--br-ink)]">
                  Download Formatted PDF
                </h4>
                <p className="text-sm text-[var(--br-ink-secondary)] mt-2 leading-relaxed">
                  Generated locally in your browser using BriefReady&apos;s
                  editorial layout. Your client text never leaves your device for
                  PDF rendering.
                </p>
              </div>
              <ul className="space-y-2 text-sm text-[var(--br-ink-secondary)]">
                <li>• Project overview &amp; status breakdown</li>
                <li>• Confirmed scope with verified quotes</li>
                <li>• Functional, technical &amp; deliverable sections</li>
                <li>• Pending decisions marked &ldquo;To be confirmed&rdquo;</li>
                <li>• Final deliverables readiness checklist</li>
              </ul>
              <button
                type="button"
                disabled={exportingPdf}
                onClick={handleDownloadPdf}
                className="w-full inline-flex items-center justify-center gap-2.5 bg-[#F45127] hover:bg-[var(--br-accent-hover)] disabled:opacity-50 text-white font-semibold text-sm px-6 py-4 rounded-xl shadow-lg shadow-[#F45127]/25 cursor-pointer transition-all"
              >
                <FileDown className="w-5 h-5" />
                {exportingPdf ? "Generating PDF..." : "Download PDF Brief"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[var(--br-border)] bg-[var(--br-surface-elevated)] overflow-hidden">
          <div className="bg-[var(--br-surface-sunken)] border-b border-[var(--br-border)] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="label-meta text-[#F45127]">
              Editable Preview ·{" "}
              {FORMAT_META.find((m) => m.id === activeFormat)?.label}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {overrides[activeFormat] !== undefined && (
                <button
                  type="button"
                  onClick={() =>
                    setOverrideState((prev) => {
                      const base = prev.key === versionKey ? prev.values : {};
                      const next = { ...base };
                      delete next[activeFormat];
                      return { key: versionKey, values: next };
                    })
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--br-border)] hover:border-[var(--br-border-strong)] text-xs font-medium text-[var(--br-ink-secondary)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--br-border-strong)] hover:bg-[var(--br-surface-hover)] text-xs font-medium text-[var(--br-ink)] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download {activeFormat === "handoff" ? ".md" : ".txt"}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F45127] hover:bg-[var(--br-accent-hover)] text-xs text-white font-semibold cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
            </div>
          </div>

          <textarea
            value={currentText}
            onChange={(e) =>
              setOverrideState((prev) => ({
                key: versionKey,
                values: {
                  ...(prev.key === versionKey ? prev.values : {}),
                  [activeFormat]: e.target.value,
                },
              }))
            }
            rows={14}
            aria-label={`${FORMAT_META.find((m) => m.id === activeFormat)?.label} editable output`}
            className="w-full p-5 sm:p-6 bg-transparent text-[var(--br-ink)] font-mono text-xs sm:text-[13px] leading-relaxed focus:outline-none focus:ring-1 focus:ring-[#F45127] focus:ring-inset resize-y"
          />
        </div>
      )}
    </div>
  );
}
