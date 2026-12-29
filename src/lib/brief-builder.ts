import type {
  AnalysisResult,
  BriefSection,
  BriefSectionItem,
  Finding,
  ProjectBrief,
} from "./types";
import { generateId } from "./utils";

function findingToBriefItem(f: Finding): BriefSectionItem {
  const answerSuffix =
    f.clarificationAnswer && f.clarificationAnswer.trim()
      ? ` — Client clarification: "${f.clarificationAnswer.trim()}"`
      : "";
  const statusPrefix =
    f.status === "CONFIRMED"
      ? f.title
      : `${f.title} — To be confirmed`;

  return {
    id: generateId("bi"),
    text: `${statusPrefix}: ${f.explanation}${answerSuffix}`,
    status: f.status,
    sourceType: f.clarificationAnswer ? "Client Clarification" : f.sourceType,
    findingId: f.id,
    evidenceQuote:
      f.evidenceVerification === "verified" ? f.verifiedQuote : null,
  };
}

function makePendingPlaceholder(text = "To be confirmed."): BriefSectionItem {
  return {
    id: generateId("bi"),
    text,
    status: "MISSING",
    sourceType: "Original Request",
  };
}

export function buildProjectBrief(
  analysis: AnalysisResult,
  previousVersion = 0
): ProjectBrief {
  const confirmed = analysis.findings.filter((f) => f.status === "CONFIRMED");
  const unclear = analysis.findings.filter((f) => f.status === "UNCLEAR");
  const missing = analysis.findings.filter((f) => f.status === "MISSING");
  const open = [...unclear, ...missing];

  const byType = (
    types: Finding["requirementType"][],
    statuses?: Finding["status"][]
  ) =>
    analysis.findings.filter(
      (f) =>
        types.includes(f.requirementType) &&
        (!statuses || statuses.includes(f.status))
    );

  const functionalItems = byType(["Functional", "Scope Boundary"]).map(
    findingToBriefItem
  );
  const nonFunctionalItems = byType(["Non-Functional"], ["CONFIRMED", "UNCLEAR"]).map(
    findingToBriefItem
  );
  const deliverableItems = byType(["Deliverable"]).map(findingToBriefItem);
  const technicalItems = byType(["Technical Constraint"]).map(findingToBriefItem);
  const responsibilityItems = byType(["Responsibility"]).map(findingToBriefItem);
  const dependencyItems = byType(["Dependency"]).map(findingToBriefItem);
  const acceptanceItems = byType(["Acceptance Criteria"], ["CONFIRMED"]).map(
    findingToBriefItem
  );

  // Build final deliverables checklist preserving confirmed vs TBC
  const checklistItems: BriefSectionItem[] = [
    ...confirmed
      .filter((f) =>
        ["Functional", "Deliverable", "Non-Functional"].includes(
          f.requirementType
        )
      )
      .map((f) => ({
        id: generateId("bi"),
        text: `[Confirmed] ${f.title}`,
        status: "CONFIRMED" as const,
        sourceType: f.clarificationAnswer
          ? ("Client Clarification" as const)
          : f.sourceType,
        findingId: f.id,
        evidenceQuote:
          f.evidenceVerification === "verified" ? f.verifiedQuote : null,
      })),
    ...open.slice(0, 6).map((f) => ({
      id: generateId("bi"),
      text: `[To be confirmed] ${f.title}`,
      status: f.status,
      sourceType: f.sourceType,
      findingId: f.id,
    })),
  ];

  const sections: BriefSection[] = [
    {
      id: "overview",
      number: "01",
      title: "Project Overview",
      description:
        "Factual summary grounded strictly in the original request and recorded client clarifications.",
      items: [
        {
          id: generateId("bi"),
          text: `Category: ${analysis.category} (${analysis.categoryMode === "manual" ? "manually selected" : `${analysis.categoryConfidence} auto-detect confidence`}).`,
          status: "CONFIRMED",
          sourceType: "Original Request",
        },
        {
          id: generateId("bi"),
          text: analysis.executiveSummary,
          status: "CONFIRMED",
          sourceType: "Original Request",
        },
      ],
      customText: "",
      userNote: "",
    },
    {
      id: "confirmed-scope",
      number: "02",
      title: "Confirmed Project Scope",
      description:
        "Requirements explicitly stated by the client or resolved through recorded clarification.",
      items:
        confirmed.length > 0
          ? confirmed.map(findingToBriefItem)
          : [
              makePendingPlaceholder(
                "To be confirmed. No requirements have verified explicit evidence yet."
              ),
            ],
      customText: "",
      userNote: "",
    },
    {
      id: "functional",
      number: "03",
      title: "Functional Requirements",
      description: "Core capabilities and scope boundaries.",
      items:
        functionalItems.length > 0
          ? functionalItems
          : [makePendingPlaceholder("To be confirmed.")],
      customText: "",
      userNote: "",
    },
    {
      id: "non-functional",
      number: "04",
      title: "Non-Functional Requirements",
      description:
        "Included only when explicitly mentioned or supported by clarification (performance, accessibility, security, style).",
      items:
        nonFunctionalItems.length > 0
          ? nonFunctionalItems
          : [
              makePendingPlaceholder(
                "To be confirmed. No non-functional targets were explicitly specified."
              ),
            ],
      customText: "",
      userNote: "",
    },
    {
      id: "deliverables",
      number: "05",
      title: "Deliverables",
      description: "Concrete outputs the client expects to receive.",
      items:
        deliverableItems.length > 0
          ? deliverableItems
          : [makePendingPlaceholder("To be confirmed.")],
      customText: "",
      userNote: "",
    },
    {
      id: "technical",
      number: "06",
      title: "Technical Constraints",
      description: "Platforms, tools, integrations, or technical requirements.",
      items:
        technicalItems.length > 0
          ? technicalItems
          : [makePendingPlaceholder("To be confirmed.")],
      customText: "",
      userNote: "",
    },
    {
      id: "responsibilities",
      number: "07",
      title: "Responsibilities",
      description: "Ownership of content, hosting, domains, accounts, and reviews.",
      items:
        responsibilityItems.length > 0
          ? responsibilityItems
          : [makePendingPlaceholder("To be confirmed.")],
      customText: "",
      userNote: "",
    },
    {
      id: "dependencies",
      number: "08",
      title: "Dependencies",
      description: "Client-supplied assets, datasets, credentials, or third-party systems.",
      items:
        dependencyItems.length > 0
          ? dependencyItems
          : [makePendingPlaceholder("To be confirmed.")],
      customText: "",
      userNote: "",
    },
    {
      id: "pending",
      number: "09",
      title: "Pending Decisions",
      description: "All unclear or missing items requiring client confirmation before committing.",
      items:
        open.length > 0
          ? open.map((f) => ({
              id: generateId("bi"),
              text: `${f.title} (${f.status}): ${f.suggestedQuestion ?? f.explanation} — To be confirmed.`,
              status: f.status,
              sourceType: f.sourceType,
              findingId: f.id,
              evidenceQuote:
                f.evidenceVerification === "verified" ? f.verifiedQuote : null,
            }))
          : [
              {
                id: generateId("bi"),
                text: "All identified questions have been resolved.",
                status: "CONFIRMED",
                sourceType: "Client Clarification",
              },
            ],
      customText: "",
      userNote: "",
    },
    {
      id: "acceptance",
      number: "10",
      title: "Acceptance Criteria",
      description:
        "Populated only when explicitly available from the request or client clarification.",
      items:
        acceptanceItems.length > 0
          ? acceptanceItems
          : [
              makePendingPlaceholder(
                "To be confirmed. No explicit acceptance criteria were provided."
              ),
            ],
      customText: "",
      userNote: "",
    },
    {
      id: "checklist",
      number: "11",
      title: "Final Deliverables Checklist",
      description: "Sign-off readiness checklist preserving unresolved markers.",
      items:
        checklistItems.length > 0
          ? checklistItems
          : [makePendingPlaceholder("To be confirmed.")],
      customText: "",
      userNote: "",
    },
  ];

  return {
    generatedAt: new Date().toISOString(),
    version: previousVersion + 1,
    projectTitle: analysis.projectTitle,
    category: analysis.category,
    sections,
  };
}

export function briefToPlainText(brief: ProjectBrief): string {
  const lines: string[] = [
    `BRIEFREADY PROJECT BRIEF (v${brief.version})`,
    `Project: ${brief.projectTitle}`,
    `Category: ${brief.category}`,
    `Generated: ${new Date(brief.generatedAt).toLocaleString()}`,
    `Note: Items marked "To be confirmed" are unresolved and NOT committed requirements.`,
    "",
  ];

  for (const section of brief.sections) {
    const activeItems = section.items.filter((i) => !i.removed);
    lines.push(`${section.number}. ${section.title.toUpperCase()}`);
    lines.push("-".repeat(Math.min(48, section.title.length + 6)));
    for (const item of activeItems) {
      const prefix =
        item.status === "CONFIRMED"
          ? "[CONFIRMED]"
          : item.status === "UNCLEAR"
            ? "[UNCLEAR — To be confirmed]"
            : item.status === "MISSING"
              ? "[MISSING — To be confirmed]"
              : "[NOTE]";
      lines.push(`• ${prefix} ${item.text}`);
      if (item.evidenceQuote) {
        lines.push(`  Evidence: "${item.evidenceQuote}"`);
      }
    }
    if (section.customText.trim()) {
      lines.push(section.customText.trim());
    }
    if (section.userNote.trim()) {
      lines.push(`User Note: ${section.userNote.trim()}`);
    }
    lines.push("");
  }

  return lines.join("\n").trim();
}
