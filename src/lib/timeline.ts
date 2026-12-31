import type { AnalysisResult, ProjectCategory, TimelineEstimate, TimelinePhase } from "./types";

interface CategoryBaseEffort {
  discovery: [number, number];
  design: [number, number];
  build: [number, number];
  qaLaunch: [number, number];
  buildLabel: string;
}

const BASE_BY_CATEGORY: Record<ProjectCategory, CategoryBaseEffort> = {
  "Website Development": {
    discovery: [1, 2],
    design: [2, 4],
    build: [3, 6],
    qaLaunch: [1, 2],
    buildLabel: "Development & Responsive Build",
  },
  "Web Application": {
    discovery: [2, 4],
    design: [4, 7],
    build: [8, 15],
    qaLaunch: [2, 4],
    buildLabel: "Core App & Integration Build",
  },
  "Mobile Application": {
    discovery: [2, 4],
    design: [4, 8],
    build: [10, 18],
    qaLaunch: [3, 5],
    buildLabel: "Mobile App & Device Testing",
  },
  "UI/UX Design": {
    discovery: [1, 3],
    design: [3, 6],
    build: [2, 5],
    qaLaunch: [1, 2],
    buildLabel: "Prototyping & Handoff Polish",
  },
  "Graphic & Brand Design": {
    discovery: [1, 2],
    design: [3, 6],
    build: [2, 4],
    qaLaunch: [1, 2],
    buildLabel: "Refinements & Print/Digital Export",
  },
  "Backend & API": {
    discovery: [2, 3],
    design: [2, 4],
    build: [6, 12],
    qaLaunch: [2, 4],
    buildLabel: "API Implementation & Integration",
  },
  "AI/ML & Data Science": {
    discovery: [2, 5],
    design: [3, 6],
    build: [7, 14],
    qaLaunch: [2, 5],
    buildLabel: "Model Training, Evaluation & UI",
  },
  "Software/Desktop Development": {
    discovery: [2, 4],
    design: [3, 6],
    build: [8, 14],
    qaLaunch: [2, 4],
    buildLabel: "Core Build, Packaging & Installers",
  },
  Other: {
    discovery: [1, 3],
    design: [2, 4],
    build: [4, 8],
    qaLaunch: [1, 2],
    buildLabel: "Core Execution & Delivery",
  },
};

function formatWeeks(days: number): string {
  const weeks = days / 5; // 5 working days per week
  if (weeks < 1) return "< 1 wk";
  const rounded = Math.round(weeks * 2) / 2;
  return `${rounded} wk${rounded === 1 ? "" : "s"}`;
}

/**
 * Computes an honest, range-based milestone estimate grounded strictly in
 * confirmed vs unresolved (unclear/missing) counts.
 * Never fabricates fixed deadlines — uncertainty explicitly widens the max range.
 */
export function buildTimelineEstimate(analysis: AnalysisResult): TimelineEstimate {
  const base = BASE_BY_CATEGORY[analysis.category] ?? BASE_BY_CATEGORY.Other;

  const confirmedCount = analysis.findings.filter(
    (f) => f.status === "CONFIRMED"
  ).length;
  const unclearCount = analysis.findings.filter(
    (f) => f.status === "UNCLEAR"
  ).length;
  const missingCount = analysis.findings.filter(
    (f) => f.status === "MISSING"
  ).length;
  const highRiskOpen = analysis.findings.filter(
    (f) => f.status !== "CONFIRMED" && f.priority === "HIGH"
  ).length;
  const unresolvedCount = unclearCount + missingCount;

  // Scope sizing factor based on confirmed requirements
  const extraScope = Math.max(0, confirmedCount - 3);
  const uncertaintyPad = unresolvedCount * 0.75 + highRiskOpen * 0.6;

  const phaseConfidence = (openWeight: number): "high" | "medium" | "low" =>
    openWeight === 0 ? "high" : openWeight <= 3 ? "medium" : "low";

  const discoveryMin = base.discovery[0];
  const discoveryMax = Math.ceil(base.discovery[1] + unresolvedCount * 0.5);

  const designMin = base.design[0] + Math.floor(extraScope * 0.25);
  const designMax = Math.ceil(
    base.design[1] + extraScope * 0.6 + uncertaintyPad * 0.35
  );

  const buildMin = base.build[0] + Math.floor(extraScope * 0.75);
  const buildMax = Math.ceil(
    base.build[1] + extraScope * 1.3 + uncertaintyPad * 0.9
  );

  const qaMin = base.qaLaunch[0];
  const qaMax = Math.ceil(base.qaLaunch[1] + Math.min(4, highRiskOpen * 0.6));

  const phases: TimelinePhase[] = [
    {
      id: "discovery",
      phase: "Discovery & Clarification",
      minDays: discoveryMin,
      maxDays: discoveryMax,
      summary:
        unresolvedCount > 0
          ? `Lock down ${unresolvedCount} open question${unresolvedCount === 1 ? "" : "s"} and confirm scope boundaries before kickoff.`
          : "All identified questions are resolved; finalize kickoff plan and credentials.",
      confidence: phaseConfidence(unresolvedCount),
      uncertaintyNote:
        unresolvedCount > 0
          ? `Widened by +${Math.ceil(unresolvedCount * 0.5)} days for ${unresolvedCount} TBC item${unresolvedCount === 1 ? "" : "s"}.`
          : undefined,
    },
    {
      id: "design",
      phase: "Structure & Design",
      minDays: designMin,
      maxDays: designMax,
      summary:
        "Draft architecture, flows, or visual direction based on confirmed requirements.",
      confidence: phaseConfidence(unclearCount),
      uncertaintyNote:
        unclearCount > 0
          ? `Depends on clarifying ${unclearCount} subjective requirement${unclearCount === 1 ? "" : "s"}.`
          : undefined,
    },
    {
      id: "build",
      phase: base.buildLabel,
      minDays: buildMin,
      maxDays: buildMax,
      summary: `Implement ${confirmedCount} confirmed item${confirmedCount === 1 ? "" : "s"} plus agreed clarifications.`,
      confidence: phaseConfidence(unresolvedCount),
      uncertaintyNote:
        highRiskOpen > 0
          ? `${highRiskOpen} high-priority open decision${highRiskOpen === 1 ? "" : "s"} directly affect build effort.`
          : undefined,
    },
    {
      id: "qa",
      phase: "QA, Review & Handover",
      minDays: qaMin,
      maxDays: qaMax,
      summary:
        "Verify against confirmed requirements, complete revisions, and hand over deliverables.",
      confidence: phaseConfidence(highRiskOpen),
    },
  ];

  const totalMinDays = phases.reduce((acc, p) => acc + p.minDays, 0);
  const totalMaxDays = phases.reduce((acc, p) => acc + p.maxDays, 0);

  const confidenceLabel =
    unresolvedCount === 0
      ? "Higher confidence — all initial questions resolved"
      : unresolvedCount <= 3
        ? "Moderate range — a few decisions still TBC"
        : "Wide planning range — confirm TBC items before committing to a deadline";

  return {
    category: analysis.category,
    totalMinDays,
    totalMaxDays,
    totalMinWeeks: formatWeeks(totalMinDays),
    totalMaxWeeks: formatWeeks(totalMaxDays),
    confirmedCount,
    unresolvedCount,
    confidenceLabel,
    disclaimer:
      "Planning range only (assumes 5 working days/week, single contributor/small team). Do NOT quote the lower bound as a fixed deadline while items remain \"To be confirmed.\"",
    phases,
  };
}
