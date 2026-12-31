"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  MessageCircle,
  Mail,
  FileDown,
  Terminal,
  Copy,
  Download,
  RotateCcw,
  Palette,
  Upload,
  X,
} from "lucide-react";
import {
  generateDeveloperHandoff,
  generateFormalEmail,
  generateWhatsAppMessage,
} from "@/lib/formatters";
import { exportProjectBriefPdf } from "@/lib/pdf-export";
import {
  DEFAULT_BRAND_SETTINGS,
  type AnalysisResult,
  type BrandSettings,
  type ProjectBrief,
} from "@/lib/types";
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
  branding: BrandSettings;
  onUpdateBranding: (next: BrandSettings) => void;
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
    subtitle: "Custom branded PDF download",
    icon: FileDown,
  },
  {
    id: "handoff",
    label: "Developer Handoff",
    subtitle: "Structured tasks & blockers",
    icon: Terminal,
  },
];

async function resizeLogoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 220;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/png"));
      };
      img.onerror = () => reject(new Error("Invalid image file."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read logo file."));
    reader.readAsDataURL(file);
  });
}

export function OutputGenerator({
  analysis,
  brief,
  branding,
  onUpdateBranding,
  onNotify,
}: OutputGeneratorProps) {
  const [activeFormat, setActiveFormat] = useState<OutputFormatId>("whatsapp");
  const [exportingPdf, setExportingPdf] = useState(false);
  const [includeTimeline, setIncludeTimeline] = useState(true);
  const [showBranding, setShowBranding] = useState(false);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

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
      await exportProjectBriefPdf(analysis, brief, branding, includeTimeline);
      onNotify("Branded PDF project brief downloaded!", "success");
    } catch {
      onNotify("Failed to generate PDF. Please try again.", "error");
    } finally {
      setExportingPdf(false);
    }
  };

  const handleLogoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onNotify("Please upload a PNG or JPG image for your logo.", "error");
      return;
    }
    try {
      const dataUrl = await resizeLogoToDataUrl(file);
      onUpdateBranding({ ...branding, logoDataUrl: dataUrl });
      onNotify("Logo added to PDF branding.", "success");
    } catch {
      onNotify("Could not process logo image.", "error");
    } finally {
      if (logoInputRef.current) logoInputRef.current.value = "";
    }
  };

  const contactLine = [
    branding.contactEmail.trim(),
    branding.contactPhone.trim(),
    branding.website.trim(),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="space-y-6">
      <div>
        <span className="label-meta text-[var(--br-accent)]">
          Multi-Format Output Generator
        </span>
        <h3 className="font-display text-2xl sm:text-3xl leading-tight text-[var(--br-ink)] mt-1">
          One Source. Four Ready Formats.
        </h3>
        <p className="text-sm text-[var(--br-muted)] mt-1.5">
          Preview and edit before copying or downloading. Every format preserves{" "}
          <strong className="text-[var(--br-ink)]">&ldquo;To be confirmed&rdquo;</strong>{" "}
          labels.
        </p>
      </div>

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
                "text-left p-4 border transition-all cursor-pointer",
                active
                  ? "bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] border-[var(--br-dark-band)] border-t-[3px] border-t-[var(--br-accent)]"
                  : "bg-[var(--br-surface)] text-[var(--br-ink)] border-[var(--br-border)] hover:border-[var(--br-border-strong)]"
              )}
            >
              <Icon
                className={cn(
                  "w-5 h-5 mb-2.5",
                  active ? "text-[var(--br-accent)]" : "text-[var(--br-ink-2)]"
                )}
              />
              <p className="font-semibold text-sm leading-tight">{fmt.label}</p>
              <p
                className={cn(
                  "text-xs mt-1",
                  active ? "text-[var(--br-dark-muted)]" : "text-[var(--br-muted)]"
                )}
              >
                {fmt.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {activeFormat === "pdf" ? (
        <div className="border border-[var(--br-border)] bg-[var(--br-surface)] p-5 sm:p-8 space-y-6">
          {/* Feature #9: Branding Toggle Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--br-border)]">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4 text-[var(--br-accent)]" />
              <span className="text-sm font-semibold text-[var(--br-ink)]">
                PDF Layout &amp; Studio Branding
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--br-ink-2)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTimeline}
                  onChange={(e) => setIncludeTimeline(e.target.checked)}
                  className="accent-[#E3522B]"
                />
                Include timeline range
              </label>
              <button
                type="button"
                onClick={() => setShowBranding((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs font-semibold transition-colors cursor-pointer",
                  showBranding
                    ? "bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] border-[var(--br-dark-band)]"
                    : "bg-[var(--br-card)] text-[var(--br-ink)] border-[var(--br-border-strong)]"
                )}
              >
                <Palette className="w-3.5 h-3.5 text-[var(--br-accent)]" />
                {showBranding ? "Hide Branding" : "Customize Branding"}
              </button>
            </div>
          </div>

          {showBranding && (
            <div className="p-5 bg-[var(--br-bg)] border border-[var(--br-border)] grid sm:grid-cols-2 gap-4 animate-br-fade-up">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--br-muted)]">
                  Your Name / Studio
                </label>
                <input
                  type="text"
                  value={branding.studioName}
                  onChange={(e) =>
                    onUpdateBranding({ ...branding, studioName: e.target.value })
                  }
                  placeholder="e.g., Studio North"
                  className="w-full bg-[var(--br-surface)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--br-muted)]">
                  Tagline / Role
                </label>
                <input
                  type="text"
                  value={branding.tagline}
                  onChange={(e) =>
                    onUpdateBranding({ ...branding, tagline: e.target.value })
                  }
                  placeholder="e.g., Product Design & Engineering"
                  className="w-full bg-[var(--br-surface)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--br-muted)]">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={branding.contactEmail}
                  onChange={(e) =>
                    onUpdateBranding({ ...branding, contactEmail: e.target.value })
                  }
                  placeholder="hello@yourstudio.com"
                  className="w-full bg-[var(--br-surface)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--br-muted)]">
                  Phone / WhatsApp
                </label>
                <input
                  type="text"
                  value={branding.contactPhone}
                  onChange={(e) =>
                    onUpdateBranding({ ...branding, contactPhone: e.target.value })
                  }
                  placeholder="+1 555 234 5678"
                  className="w-full bg-[var(--br-surface)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--br-muted)]">
                  Website
                </label>
                <input
                  type="text"
                  value={branding.website}
                  onChange={(e) =>
                    onUpdateBranding({ ...branding, website: e.target.value })
                  }
                  placeholder="https://yourstudio.com"
                  className="w-full bg-[var(--br-surface)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[var(--br-muted)]">
                  Optional Logo (PNG / JPG)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={(e) => void handleLogoUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border border-[var(--br-border-strong)] bg-[var(--br-surface)] hover:bg-[var(--br-card)] text-xs font-semibold cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {branding.logoDataUrl ? "Replace Logo" : "Upload Logo"}
                  </button>
                  {branding.logoDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBranding({ ...branding, logoDataUrl: null })
                      }
                      aria-label="Remove uploaded logo"
                      className="inline-flex items-center gap-1 px-2.5 py-2 border border-[var(--br-border)] text-xs text-[var(--br-muted)] hover:text-[var(--br-accent)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <div className="sm:col-span-2 space-y-1">
                <label className="text-xs font-semibold text-[var(--br-muted)]">
                  PDF Footer Note
                </label>
                <input
                  type="text"
                  value={branding.footerNote}
                  onChange={(e) =>
                    onUpdateBranding({ ...branding, footerNote: e.target.value })
                  }
                  className="w-full bg-[var(--br-surface)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3 py-2 text-sm focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2 flex justify-between items-center pt-1">
                <span className="text-[11px] text-[var(--br-muted)]">
                  Saved locally and reused across all future PDF exports.
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateBranding({ ...DEFAULT_BRAND_SETTINGS })}
                  className="text-xs font-semibold text-[var(--br-muted)] hover:text-[var(--br-ink)] underline cursor-pointer"
                >
                  Reset to BriefReady defaults
                </button>
              </div>
            </div>
          )}

          <div className="grid lg:grid-cols-12 gap-8 items-start">
            {/* Live Branded PDF Preview Sheet */}
            <div className="lg:col-span-7 border border-[var(--br-border-strong)] bg-white text-[#1F1E1C] shadow-md overflow-hidden font-sans">
              <div className="bg-[#1B1A18] text-[#F1EFEA] p-5 border-b-4 border-[#E3522B] flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#E3522B] block truncate">
                    {(branding.studioName || "BriefReady").trim()} ·{" "}
                    {(branding.tagline || "Evidence-First Project Brief").trim()}
                  </span>
                  <h4 className="font-display text-2xl leading-tight mt-2 text-white">
                    {brief.projectTitle}
                  </h4>
                  <p className="text-xs text-[#A9A39A] mt-1.5">
                    {brief.category} · Version {brief.version}
                  </p>
                  {contactLine && (
                    <p className="text-[11px] text-[#D7D2C8] mt-1.5 truncate">
                      {contactLine}
                    </p>
                  )}
                </div>
                {branding.logoDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={branding.logoDataUrl}
                    alt="Uploaded studio logo preview"
                    className="w-12 h-12 object-contain bg-white/95 p-1 shrink-0"
                  />
                )}
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[#E3522B] text-white p-2.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.06em]">
                      Confirmed
                    </span>
                    <p className="font-display text-2xl leading-none mt-1">
                      {analysis.findings.filter((f) => f.status === "CONFIRMED").length}
                    </p>
                  </div>
                  <div className="bg-[#F7E2D8] text-[#1F1E1C] p-2.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.06em]">
                      Unclear
                    </span>
                    <p className="font-display text-2xl leading-none mt-1">
                      {analysis.findings.filter((f) => f.status === "UNCLEAR").length}
                    </p>
                  </div>
                  <div className="bg-[#1B1A18] text-[#F1EFEA] p-2.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#E3522B]">
                      Missing
                    </span>
                    <p className="font-display text-2xl leading-none mt-1">
                      {analysis.findings.filter((f) => f.status === "MISSING").length}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 text-xs text-[#4E4A45]">
                  {brief.sections.slice(0, 4).map((s) => (
                    <div key={s.id} className="border-t border-[#E5E1D8] pt-2">
                      <p className="font-semibold text-[#1F1E1C]">
                        {s.number}. {s.title}
                      </p>
                      <p className="text-[#767169] line-clamp-1 mt-0.5">
                        {s.items.find((i) => !i.removed)?.text || "To be confirmed."}
                      </p>
                    </div>
                  ))}
                  <p className="text-[11px] text-[#767169] pt-1">
                    + {Math.max(0, brief.sections.length - 4)} more sections
                    {includeTimeline ? " + Section 12: Rough Timeline Range" : ""}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div>
                <h4 className="font-display text-2xl leading-tight text-[var(--br-ink)]">
                  Download Branded PDF
                </h4>
                <p className="text-sm text-[var(--br-ink-2)] mt-2 leading-relaxed">
                  Generated locally in your browser with your studio header, logo,
                  contact line, and custom footer note.
                </p>
              </div>
              <ul className="space-y-2 text-sm text-[var(--br-ink-2)]">
                <li>• Custom studio name, logo &amp; contact details</li>
                <li>• Confirmed scope with verified quotes</li>
                <li>• All 11 structured brief sections</li>
                <li>• Pending decisions marked &ldquo;To be confirmed&rdquo;</li>
                {includeTimeline && <li>• Rough milestone &amp; effort range table</li>}
              </ul>
              <button
                type="button"
                disabled={exportingPdf}
                onClick={handleDownloadPdf}
                className="w-full inline-flex items-center justify-center gap-2 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] disabled:opacity-50 text-white font-semibold text-sm px-6 py-4 cursor-pointer transition-colors"
              >
                <FileDown className="w-5 h-5" />
                {exportingPdf ? "Generating PDF..." : "Download Branded PDF"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="border border-[var(--br-border)] bg-[var(--br-surface)] overflow-hidden">
          <div className="bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--br-accent)]">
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
                  className="inline-flex items-center gap-1 px-2.5 py-1 border border-[var(--br-dark-border)] hover:border-[var(--br-accent)] text-xs font-medium text-[var(--br-dark-ink)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={handleDownloadText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--br-dark-border)] hover:border-[var(--br-accent)] text-xs font-medium text-[var(--br-dark-ink)] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download {activeFormat === "handoff" ? ".md" : ".txt"}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-xs text-white font-semibold cursor-pointer"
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
            className="w-full p-5 sm:p-7 bg-[var(--br-surface)] text-[var(--br-ink)] font-sans text-[14.5px] sm:text-[15px] leading-[1.72] focus:outline-none focus:ring-1 focus:ring-[var(--br-accent)] focus:ring-inset resize-y"
          />
        </div>
      )}
    </div>
  );
}
