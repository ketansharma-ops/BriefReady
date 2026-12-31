import { buildTimelineEstimate } from "./timeline";
import type { AnalysisResult, BrandSettings, ProjectBrief } from "./types";
import { slugifyFilename } from "./utils";

/**
 * Browser-side editorial PDF exporter using dynamic jsPDF import.
 * Supports custom freelancer/studio branding (name, tagline, contact info, logo)
 * and optional rough timeline ranges.
 */
export async function exportProjectBriefPdf(
  analysis: AnalysisResult,
  brief: ProjectBrief,
  branding?: BrandSettings,
  includeTimeline = true
): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 44;
  const maxWidth = pageWidth - marginX * 2;
  let y = 0;

  const studioName = (branding?.studioName || "BriefReady").trim();
  const tagline = (branding?.tagline || "Evidence-First Project Brief").trim();
  const contactParts = [
    branding?.contactEmail?.trim(),
    branding?.contactPhone?.trim(),
    branding?.website?.trim(),
  ].filter(Boolean) as string[];
  const footerNote =
    branding?.footerNote?.trim() ||
    'BriefReady — Items marked "To be confirmed" are unresolved decisions, not confirmed commitments.';

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 48;
    }
  };

  // Header band
  doc.setFillColor(27, 26, 24);
  doc.rect(0, 0, pageWidth, contactParts.length > 0 ? 142 : 128, "F");

  // Accent bar
  doc.setFillColor(227, 82, 43);
  doc.rect(0, contactParts.length > 0 ? 142 : 128, pageWidth, 4, "F");

  // Optional uploaded logo in top-right of header
  let titleMaxWidth = maxWidth;
  if (branding?.logoDataUrl) {
    try {
      const format = branding.logoDataUrl.includes("image/jpeg") ? "JPEG" : "PNG";
      doc.addImage(branding.logoDataUrl, format, pageWidth - marginX - 52, 26, 52, 52);
      titleMaxWidth = maxWidth - 68;
    } catch {
      // Ignore malformed images gracefully
    }
  }

  doc.setTextColor(227, 82, 43);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(`${studioName.toUpperCase()}  ·  ${tagline.toUpperCase()}`, marginX, 34);

  doc.setTextColor(241, 239, 234);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(21);
  const titleLines = doc.splitTextToSize(brief.projectTitle, titleMaxWidth);
  doc.text(titleLines.slice(0, 2), marginX, 64);

  doc.setTextColor(180, 175, 168);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  const metaLine = `Category: ${brief.category}   |   Brief v${brief.version}   |   Generated: ${new Date(
    brief.generatedAt
  ).toLocaleDateString()}`;
  doc.text(metaLine, marginX, 108);

  if (contactParts.length > 0) {
    doc.setTextColor(215, 210, 200);
    doc.setFontSize(8.5);
    doc.text(contactParts.join("   ·   "), marginX, 126);
  }

  y = contactParts.length > 0 ? 172 : 158;

  if (analysis.isDemo) {
    doc.setFillColor(247, 226, 216);
    doc.rect(marginX, y - 12, maxWidth, 24, "F");
    doc.setTextColor(127, 49, 25);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text(
      "PREVIEW DEMO OUTPUT — Configure GEMINI_API_KEY for live model analysis.",
      marginX + 10,
      y + 3
    );
    y += 28;
  }

  // Summary counters
  const confirmedCount = analysis.findings.filter(
    (f) => f.status === "CONFIRMED"
  ).length;
  const unclearCount = analysis.findings.filter(
    (f) => f.status === "UNCLEAR"
  ).length;
  const missingCount = analysis.findings.filter(
    (f) => f.status === "MISSING"
  ).length;

  const boxW = (maxWidth - 16) / 3;
  const drawMetric = (
    x: number,
    label: string,
    count: number,
    fill: [number, number, number],
    textCol: [number, number, number]
  ) => {
    doc.setFillColor(...fill);
    doc.rect(x, y, boxW, 48, "F");
    doc.setTextColor(...textCol);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(label, x + 12, y + 16);
    doc.setFontSize(20);
    doc.text(String(count), x + 12, y + 38);
  };

  drawMetric(marginX, "CONFIRMED", confirmedCount, [227, 82, 43], [255, 255, 255]);
  drawMetric(
    marginX + boxW + 8,
    "UNCLEAR",
    unclearCount,
    [247, 226, 216],
    [31, 30, 28]
  );
  drawMetric(
    marginX + (boxW + 8) * 2,
    "MISSING",
    missingCount,
    [27, 26, 24],
    [241, 239, 234]
  );

  y += 68;

  // Sections
  for (const section of brief.sections) {
    const activeItems = section.items.filter((i) => !i.removed);
    if (
      activeItems.length === 0 &&
      !section.customText.trim() &&
      !section.userNote.trim()
    ) {
      continue;
    }

    ensureSpace(44);

    doc.setTextColor(227, 82, 43);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text(section.number, marginX, y);

    doc.setTextColor(31, 30, 28);
    doc.setFontSize(11.5);
    doc.text(section.title, marginX + 22, y);

    doc.setDrawColor(215, 210, 199);
    doc.setLineWidth(0.75);
    doc.line(marginX, y + 6, pageWidth - marginX, y + 6);
    y += 20;

    for (const item of activeItems) {
      const badge =
        item.status === "CONFIRMED"
          ? "CONFIRMED"
          : item.status === "UNCLEAR"
            ? "UNCLEAR · TBC"
            : item.status === "MISSING"
              ? "MISSING · TBC"
              : "NOTE";

      const badgeColor: [number, number, number] =
        item.status === "CONFIRMED"
          ? [227, 82, 43]
          : item.status === "UNCLEAR"
            ? [127, 49, 25]
            : [82, 78, 73];

      const wrapped = doc.splitTextToSize(item.text, maxWidth - 10);
      const quoteLines = item.evidenceQuote
        ? doc.splitTextToSize(`Evidence: "${item.evidenceQuote}"`, maxWidth - 20)
        : [];
      const needed = 14 + wrapped.length * 12 + quoteLines.length * 11 + 6;
      ensureSpace(needed);

      doc.setTextColor(...badgeColor);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.text(badge, marginX + 4, y);
      y += 11;

      doc.setTextColor(31, 30, 28);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.text(wrapped, marginX + 4, y);
      y += wrapped.length * 12 + 2;

      if (quoteLines.length > 0) {
        doc.setTextColor(100, 96, 90);
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.text(quoteLines, marginX + 12, y);
        y += quoteLines.length * 11 + 2;
      }
      y += 5;
    }

    if (section.customText.trim()) {
      const lines = doc.splitTextToSize(section.customText.trim(), maxWidth - 8);
      ensureSpace(lines.length * 12 + 12);
      doc.setTextColor(31, 30, 28);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.text(lines, marginX + 4, y);
      y += lines.length * 12 + 6;
    }

    if (section.userNote.trim()) {
      const noteLines = doc.splitTextToSize(
        `Note: ${section.userNote.trim()}`,
        maxWidth - 16
      );
      ensureSpace(noteLines.length * 11 + 14);
      doc.setFillColor(236, 233, 226);
      doc.rect(marginX + 4, y - 9, maxWidth - 8, noteLines.length * 11 + 10, "F");
      doc.setTextColor(78, 74, 69);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8.5);
      doc.text(noteLines, marginX + 10, y + 2);
      y += noteLines.length * 11 + 12;
    }

    y += 10;
  }

  // Optional Feature #8: Rough Timeline & Effort Ranges section
  if (includeTimeline) {
    const timeline = buildTimelineEstimate(analysis);
    ensureSpace(120);
    doc.setTextColor(227, 82, 43);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text("12", marginX, y);
    doc.setTextColor(31, 30, 28);
    doc.setFontSize(11.5);
    doc.text("Rough Timeline & Effort Range", marginX + 22, y);
    doc.setDrawColor(215, 210, 199);
    doc.line(marginX, y + 6, pageWidth - marginX, y + 6);
    y += 20;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(
      `Estimated total: ${timeline.totalMinDays}–${timeline.totalMaxDays} working days (${timeline.totalMinWeeks} – ${timeline.totalMaxWeeks})`,
      marginX + 4,
      y
    );
    y += 14;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    for (const p of timeline.phases) {
      ensureSpace(24);
      doc.setTextColor(31, 30, 28);
      doc.text(`• ${p.phase}: ${p.minDays}–${p.maxDays} days`, marginX + 8, y);
      y += 12;
      doc.setTextColor(118, 113, 105);
      doc.setFontSize(8);
      doc.text(p.summary, marginX + 16, y);
      doc.setFontSize(9);
      y += 13;
    }

    const discLines = doc.splitTextToSize(timeline.disclaimer, maxWidth - 8);
    ensureSpace(discLines.length * 10 + 8);
    doc.setTextColor(118, 113, 105);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.text(discLines, marginX + 4, y + 2);
  }

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(215, 210, 199);
    doc.setLineWidth(0.5);
    doc.line(marginX, pageHeight - 36, pageWidth - marginX, pageHeight - 36);
    doc.setTextColor(118, 113, 105);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.text(footerNote.slice(0, 95), marginX, pageHeight - 22);
    doc.text(
      `Page ${p} of ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 22,
      { align: "right" }
    );
  }

  doc.save(
    `${slugifyFilename(studioName)}-${slugifyFilename(brief.projectTitle)}-v${brief.version}.pdf`
  );
}
