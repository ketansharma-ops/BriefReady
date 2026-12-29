import type { AnalysisResult, Finding, ProjectBrief } from "./types";

function priorityRank(p: Finding["priority"]): number {
  return p === "HIGH" ? 0 : p === "MEDIUM" ? 1 : 2;
}

function getOpenQuestions(analysis: AnalysisResult): Finding[] {
  return analysis.findings
    .filter((f) => f.status === "UNCLEAR" || f.status === "MISSING")
    .sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority));
}

export function generateWhatsAppMessage(analysis: AnalysisResult): string {
  const confirmed = analysis.findings.filter((f) => f.status === "CONFIRMED");
  const open = getOpenQuestions(analysis).slice(0, 6);

  const lines: string[] = [
    `Hi! Thanks for sharing your ${analysis.category.toLowerCase()} request. I reviewed everything carefully so we can align before starting.`,
    "",
  ];

  if (confirmed.length > 0) {
    lines.push(
      `What I've confirmed so far: ${confirmed
        .slice(0, 4)
        .map((c) => c.title)
        .join(", ")}.`
    );
    lines.push("");
  }

  if (open.length === 0) {
    lines.push(
      "Everything looks clearly specified on my end. Let me know if you'd like me to share the final scope and timeline to kick off!"
    );
    return lines.join("\n");
  }

  lines.push("Before I share a firm timeline and estimate, could you confirm a few quick points?");
  lines.push("");
  open.forEach((item, idx) => {
    const q = item.suggestedQuestion || `Could you clarify: ${item.title}?`;
    lines.push(`${idx + 1}. ${q} (To be confirmed)`);
  });
  lines.push("");
  lines.push("Once you reply, I'll update the project brief right away. Thanks!");
  return lines.join("\n");
}

export function generateFormalEmail(analysis: AnalysisResult): string {
  const confirmed = analysis.findings.filter((f) => f.status === "CONFIRMED");
  const open = getOpenQuestions(analysis);

  const lines: string[] = [
    `Subject: Clarifying requirements for your ${analysis.projectTitle}`,
    "",
    "Hello,",
    "",
    `Thank you for sharing the details for your ${analysis.category.toLowerCase()} project. To ensure an accurate scope, timeline, and estimate—with no hidden assumptions—I have reviewed your request and separated confirmed details from open questions.`,
    "",
  ];

  if (confirmed.length > 0) {
    lines.push("Confirmed from your message:");
    confirmed.forEach((item) => {
      const ev =
        item.evidenceVerification === "verified" && item.verifiedQuote
          ? ` (Ref: "${item.verifiedQuote}")`
          : "";
      lines.push(`- ${item.title}${ev}`);
    });
    lines.push("");
  }

  if (open.length > 0) {
    lines.push("Open questions (To be confirmed):");
    open.forEach((item, idx) => {
      const q =
        item.suggestedQuestion || `Please clarify expectations for ${item.title}.`;
      lines.push(
        `${idx + 1}. [${item.priority} priority — ${item.impactAreas.join(", ") || "Scope"}] ${item.title}: ${q}`
      );
    });
    lines.push("");
    lines.push(
      "Items listed above remain marked \"To be confirmed\" until we agree on the details. Once clarified, I will send over the finalized project brief and delivery plan."
    );
  } else {
    lines.push(
      "All initial requirements appear clearly defined. Please let me know if there are any additional constraints before we confirm the final schedule."
    );
  }

  lines.push("");
  lines.push("Best regards,");
  lines.push("[Your Name]");
  return lines.join("\n");
}

export function generateDeveloperHandoff(
  analysis: AnalysisResult,
  brief: ProjectBrief
): string {
  const confirmed = analysis.findings.filter((f) => f.status === "CONFIRMED");
  const functional = analysis.findings.filter(
    (f) => f.requirementType === "Functional"
  );
  const technical = analysis.findings.filter(
    (f) => f.requirementType === "Technical Constraint"
  );
  const dependencies = analysis.findings.filter(
    (f) => f.requirementType === "Dependency"
  );
  const responsibilities = analysis.findings.filter(
    (f) => f.requirementType === "Responsibility"
  );
  const open = getOpenQuestions(analysis);

  const lines: string[] = [
    `# DEVELOPER HANDOFF — ${analysis.projectTitle.toUpperCase()}`,
    `Category: ${analysis.category}`,
    `Brief Version: v${brief.version}`,
    `Source Mode: ${analysis.isDemo ? "Demo Rule Engine (preview)" : analysis.modelName}`,
    "",
    "> Rule: Do NOT implement items marked \"To be confirmed\" until stakeholder sign-off.",
    "",
    "## 1. Confirmed Tasks",
  ];

  if (confirmed.length > 0) {
    confirmed.forEach((f) => {
      lines.push(`- [x] ${f.title} (${f.requirementType} | ${f.priority})`);
      lines.push(`      ${f.explanation}`);
      if (f.clarificationAnswer) {
        lines.push(`      Clarification: "${f.clarificationAnswer}"`);
      } else if (f.evidenceVerification === "verified" && f.verifiedQuote) {
        lines.push(`      Evidence: "${f.verifiedQuote}"`);
      }
    });
  } else {
    lines.push("- To be confirmed.");
  }

  lines.push("", "## 2. Functional Requirements");
  if (functional.length > 0) {
    functional.forEach((f) => {
      const flag = f.status === "CONFIRMED" ? "CONFIRMED" : "To be confirmed";
      lines.push(`- [${flag}] ${f.title}: ${f.explanation}`);
    });
  } else {
    lines.push("- To be confirmed.");
  }

  lines.push("", "## 3. Dependencies");
  if (dependencies.length > 0) {
    dependencies.forEach((f) => {
      const flag = f.status === "CONFIRMED" ? "CONFIRMED" : "To be confirmed";
      lines.push(`- [${flag}] ${f.title}: ${f.explanation}`);
    });
  } else {
    lines.push("- To be confirmed.");
  }

  lines.push("", "## 4. Responsibilities");
  if (responsibilities.length > 0) {
    responsibilities.forEach((f) => {
      const flag = f.status === "CONFIRMED" ? "CONFIRMED" : "To be confirmed";
      lines.push(`- [${flag}] ${f.title}: ${f.explanation}`);
    });
  } else {
    lines.push("- To be confirmed.");
  }

  lines.push("", "## 5. Technical Constraints");
  if (technical.length > 0) {
    technical.forEach((f) => {
      const flag = f.status === "CONFIRMED" ? "CONFIRMED" : "To be confirmed";
      lines.push(`- [${flag}] ${f.title}: ${f.explanation}`);
    });
  } else {
    lines.push("- To be confirmed.");
  }

  lines.push("", "## 6. Unresolved Implementation Decisions (BLOCKERS)");
  if (open.length > 0) {
    open.forEach((f) => {
      lines.push(
        `- [ ] [${f.status} | ${f.priority}] ${f.title} — To be confirmed.`
      );
      if (f.suggestedQuestion) {
        lines.push(`      Ask: ${f.suggestedQuestion}`);
      }
    });
  } else {
    lines.push("- None open at this time.");
  }

  return lines.join("\n");
}
