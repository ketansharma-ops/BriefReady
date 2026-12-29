import type { AnalysisResult, ProjectBrief } from "./types";
import { slugifyFilename } from "./utils";

/**
 * Browser-side editorial PDF exporter using dynamic jsPDF import so initial
 * bundle size stays lean.
 */
export async function exportProjectBriefPdf(
  analysis: AnalysisResult,
  brief: ProjectBrief
): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 44;
  const maxWidth = pageWidth - marginX * 2;
  let y = 0;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 52) {
      doc.addPage();
      y = 48;
    }
  };

  // Editorial dark header band
  doc.setFillColor(21, 21, 21); // #151515
  doc.rect(0, 0, pageWidth, 126, "F");

  // Vivid orange-red accent bar
  doc.setFillColor(244, 81, 39); // #F45127
  doc.rect(0, 126, pageWidth, 5, "F");

  doc.setTextColor(244, 81, 39);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("BRIEFREADY  /  EVIDENCE-FIRST PROJECT BRIEF", marginX, 34);

  doc.setTextColor(243, 241, 236);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  const titleLines = doc.splitTextToSize(
    brief.projectTitle.toUpperCase(),
    maxWidth
  );
  doc.text(titleLines.slice(0, 2), marginX, 64);

  doc.setTextColor(190, 185, 178);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  const metaLine = `Category: ${brief.category}   |   Brief v${brief.version}   |   Generated: ${new Date(
    brief.generatedAt
  ).toLocaleDateString()}`;
  doc.text(metaLine, marginX, 108);

  y = 156;

  // Demo badge if demo mode
  if (analysis.isDemo) {
    doc.setFillColor(248, 217, 204);
    doc.rect(marginX, y - 12, maxWidth, 24, "F");
    doc.setTextColor(140, 45, 18);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.text(
      "PREVIEW DEMO OUTPUT — Configure an AI API key for live model analysis.",
      marginX + 10,
      y + 3
    );
    y += 28;
  }

  // Summary counters row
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

  drawMetric(marginX, "CONFIRMED", confirmedCount, [244, 81, 39], [255, 255, 255]);
  drawMetric(
    marginX + boxW + 8,
    "UNCLEAR",
    unclearCount,
    [248, 217, 204],
    [23, 23, 23]
  );
  drawMetric(
    marginX + (boxW + 8) * 2,
    "MISSING",
    missingCount,
    [21, 21, 21],
    [243, 241, 236]
  );

  y += 66;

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

    // Section heading with rule
    doc.setTextColor(244, 81, 39);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text(section.number, marginX, y);

    doc.setTextColor(23, 23, 23);
    doc.setFontSize(12);
    doc.text(section.title.toUpperCase(), marginX + 22, y);

    doc.setDrawColor(23, 23, 23);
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
          ? [244, 81, 39]
          : item.status === "UNCLEAR"
            ? [140, 45, 18]
            : [60, 60, 58];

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

      doc.setTextColor(23, 23, 23);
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
      doc.setTextColor(23, 23, 23);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.text(lines, marginX + 4, y);
      y += lines.length * 12 + 6;
    }

    if (section.userNote.trim()) {
      const noteLines = doc.splitTextToSize(
        `User Note: ${section.userNote.trim()}`,
        maxWidth - 16
      );
      ensureSpace(noteLines.length * 11 + 14);
      doc.setFillColor(232, 230, 225);
      doc.rect(marginX + 4, y - 9, maxWidth - 8, noteLines.length * 11 + 10, "F");
      doc.setTextColor(65, 62, 58);
      doc.setFont("helvetica", "italic");
      doc.setFontSize(8.5);
      doc.text(noteLines, marginX + 10, y + 2);
      y += noteLines.length * 11 + 12;
    }

    y += 10;
  }

  // Footer across all pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(214, 210, 201);
    doc.setLineWidth(0.5);
    doc.line(marginX, pageHeight - 36, pageWidth - marginX, pageHeight - 36);
    doc.setTextColor(119, 115, 110);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(
      "BriefReady — Items marked \"To be confirmed\" are unresolved decisions, not confirmed commitments.",
      marginX,
      pageHeight - 22
    );
    doc.text(
      `Page ${p} of ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 22,
      { align: "right" }
    );
  }

  doc.save(`briefready-${slugifyFilename(brief.projectTitle)}-v${brief.version}.pdf`);
}
