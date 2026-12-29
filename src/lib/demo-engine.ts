import { detectProjectCategory, getCategoryConfig } from "./categories";
import { verifyEvidenceQuote } from "./evidence";
import type {
  AnalysisResult,
  Finding,
  ImpactArea,
  Priority,
  ProjectCategory,
  VaguenessItem,
} from "./types";
import { generateId } from "./utils";

interface VaguenessPattern {
  regex: RegExp;
  whyAmbiguous: string;
  needsClarification: string;
  suggestedQuestion: string;
  impactAreas: ImpactArea[];
  priority: Priority;
}

const VAGUENESS_PATTERNS: VaguenessPattern[] = [
  {
    regex: /\bmodern\b/i,
    whyAmbiguous:
      '"Modern" is subjective and means different things across industries and brands (minimal editorial, bold geometric, corporate, or motion-heavy).',
    needsClarification:
      "2–3 visual reference examples, brand colors/typography, or what the client wants to avoid.",
    suggestedQuestion:
      "Could you share 2–3 examples of designs or websites you consider 'modern' and note what you like about each?",
    impactAreas: ["Scope", "Cost"],
    priority: "MEDIUM",
  },
  {
    regex: /\bsimple\b/i,
    whyAmbiguous:
      '"Simple" does not define the number of features, screens, interactions, or edge cases included in scope.',
    needsClarification: "Concrete list of must-have features versus anything deferred.",
    suggestedQuestion:
      "When you say 'simple', which exact features are essential for version 1 and what can wait for later?",
    impactAreas: ["Scope", "Cost"],
    priority: "HIGH",
  },
  {
    regex: /\buser[- ]friendly\b/i,
    whyAmbiguous:
      '"User-friendly" is a quality goal rather than a measurable requirement or acceptance criterion.',
    needsClarification:
      "Target user profile, accessibility expectations, or key tasks users must complete easily.",
    suggestedQuestion:
      "Who are the primary users, and what are the top 2–3 actions they need to complete with minimal friction?",
    impactAreas: ["Scope", "Implementation"],
    priority: "MEDIUM",
  },
  {
    regex: /\beasy to use\b/i,
    whyAmbiguous:
      '"Easy to use" lacks measurable usability targets or defined user journeys.',
    needsClarification:
      "Key workflows, user familiarity level, and whether usability testing is expected.",
    suggestedQuestion:
      "Which specific workflow needs to feel easiest, and are there existing pain points we should solve?",
    impactAreas: ["Scope", "Implementation"],
    priority: "MEDIUM",
  },
  {
    regex: /\bfast\b/i,
    whyAmbiguous:
      '"Fast" can mean sub-second page loads, Core Web Vitals targets, or rapid project delivery.',
    needsClarification:
      "Specific performance metric (e.g., load time on 4G mobile) or confirmation if this refers to delivery speed.",
    suggestedQuestion:
      "Do you have specific performance targets (such as mobile load speed) or hosting constraints we should plan for?",
    impactAreas: ["Implementation", "Cost"],
    priority: "MEDIUM",
  },
  {
    regex: /\b(as soon as possible|asap)\b/i,
    whyAmbiguous:
      '"ASAP" gives no hard deadline, launch window, or review turnaround commitment.',
    needsClarification:
      "Exact target date, whether there is an external event driving it, and client feedback turnaround speed.",
    suggestedQuestion:
      "What is your ideal launch date, and is there a fixed deadline or event driving this timeline?",
    impactAreas: ["Timeline", "Cost"],
    priority: "HIGH",
  },
  {
    regex: /\bsoon\b/i,
    whyAmbiguous:
      '"Soon" could mean two weeks, next month, or this quarter, making scheduling impossible.',
    needsClarification: "Concrete calendar window or target launch week.",
    suggestedQuestion:
      "What exact date or week are you aiming to launch?",
    impactAreas: ["Timeline", "Cost"],
    priority: "HIGH",
  },
  {
    regex: /\bprofessional\b/i,
    whyAmbiguous:
      '"Professional" varies widely by sector and does not define visual tone, content quality, or polish level.',
    needsClarification: "Brand voice, industry references, and whether copy/assets are finalized.",
    suggestedQuestion:
      "What brand tone should the project communicate, and do you have existing brand guidelines?",
    impactAreas: ["Scope"],
    priority: "LOW",
  },
  {
    regex: /\battractive\b|\bnice\b|\bclean\b/i,
    whyAmbiguous:
      "Aesthetic adjectives cannot be objectively verified without reference examples or agreed design direction.",
    needsClarification: "Reference examples, color preferences, and layout style expectations.",
    suggestedQuestion:
      "Could you share 2 visual references that reflect the look and feel you have in mind?",
    impactAreas: ["Scope"],
    priority: "LOW",
  },
  {
    regex: /\bflexible\b/i,
    whyAmbiguous:
      '"Flexible" budget gives no range to guide architecture, MVP scope, or trade-off decisions.',
    needsClarification: "Approximate budget band or ceiling.",
    suggestedQuestion:
      "What approximate budget range should we design the scope around so we can recommend the right approach?",
    impactAreas: ["Cost", "Scope"],
    priority: "HIGH",
  },
  {
    regex: /\bvery accurate\b|\baccurate\b/i,
    whyAmbiguous:
      '"Accurate" has no quantitative metric (e.g., precision, recall, F1, RMSE) or threshold.',
    needsClarification: "Target evaluation metric, baseline performance, and cost of false positives vs false negatives.",
    suggestedQuestion:
      "How will you measure success for the model—is there a specific accuracy metric or current benchmark to beat?",
    impactAreas: ["Scope", "Implementation", "Cost"],
    priority: "HIGH",
  },
  {
    regex: /\bsecure\b/i,
    whyAmbiguous:
      '"Secure" can range from standard HTTPS and role checks to formal compliance (SOC 2, HIPAA, GDPR, pen-testing).',
    needsClarification: "Specific security, authentication, privacy, or regulatory requirements.",
    suggestedQuestion:
      "Are there specific security standards, data privacy regulations, or compliance rules this project must meet?",
    impactAreas: ["Implementation", "Cost", "Scope"],
    priority: "HIGH",
  },
];

interface ExplicitSignal {
  regex: RegExp;
  title: string;
  requirementType: Finding["requirementType"];
  explanation: string;
  priority: Priority;
  status?: Finding["status"];
  suggestedQuestion?: string | null;
  impactAreas: ImpactArea[];
}

const EXPLICIT_SIGNALS: ExplicitSignal[] = [
  {
    regex: /[^.!?\n]*\bhomepage\b[^.!?\n]*/i,
    title: "Homepage",
    requirementType: "Functional",
    explanation: "The client explicitly requested a homepage.",
    priority: "HIGH",
    impactAreas: ["Scope"],
  },
  {
    regex: /[^.!?\n]*\bservices section\b[^.!?\n]*/i,
    title: "Services Section",
    requirementType: "Functional",
    explanation: "The client explicitly requested a section presenting their services.",
    priority: "HIGH",
    impactAreas: ["Scope"],
  },
  {
    regex: /[^.!?\n]*\bcontact form\b[^.!?\n]*/i,
    title: "Contact Form",
    requirementType: "Functional",
    explanation: "The client explicitly requested a contact form.",
    priority: "HIGH",
    impactAreas: ["Scope", "Implementation"],
  },
  {
    regex: /[^.!?\n]*\bmobile\b[^.!?\n]*/i,
    title: "Mobile Support",
    requirementType: "Non-Functional",
    explanation: "Mobile experience is explicitly referenced in the request.",
    priority: "HIGH",
    impactAreas: ["Implementation", "Scope"],
  },
  {
    regex: /[^.!?\n]*\b(ios and android|ios|android)\b[^.!?\n]*/i,
    title: "Target Mobile Platforms",
    requirementType: "Technical Constraint",
    explanation: "The client named specific mobile operating system target(s).",
    priority: "HIGH",
    impactAreas: ["Scope", "Cost", "Implementation"],
  },
  {
    regex: /[^.!?\n]*\bbook classes?\b[^.!?\n]*/i,
    title: "Class Booking Capability",
    requirementType: "Functional",
    explanation: "Members should be able to book classes through the application.",
    priority: "HIGH",
    impactAreas: ["Scope", "Implementation"],
  },
  {
    regex: /[^.!?\n]*\bpush notifications?\b[^.!?\n]*/i,
    title: "Push Notifications",
    requirementType: "Functional",
    explanation: "The client explicitly requested push notifications.",
    priority: "MEDIUM",
    impactAreas: ["Implementation", "Scope"],
  },
  {
    regex: /[^.!?\n]*\bfigma\b[^.!?\n]*/i,
    title: "Figma Design Deliverable",
    requirementType: "Technical Constraint",
    explanation: "The client specified Figma as the design tool/format.",
    priority: "HIGH",
    impactAreas: ["Scope"],
  },
  {
    regex: /[^.!?\n]*\bwireframes?\b[^.!?\n]*/i,
    title: "Wireframes",
    requirementType: "Deliverable",
    explanation: "Wireframes are explicitly listed as a required deliverable.",
    priority: "HIGH",
    impactAreas: ["Scope", "Timeline"],
  },
  {
    regex: /[^.!?\n]*\b(high-fidelity mockups?|mockups?)\b[^.!?\n]*/i,
    title: "High-Fidelity Mockups",
    requirementType: "Deliverable",
    explanation: "High-fidelity mockups are explicitly requested.",
    priority: "HIGH",
    impactAreas: ["Scope", "Timeline"],
  },
  {
    regex: /[^.!?\n]*\binteractive prototype\b[^.!?\n]*/i,
    title: "Interactive Prototype",
    requirementType: "Deliverable",
    explanation: "An interactive prototype is explicitly requested.",
    priority: "HIGH",
    impactAreas: ["Scope", "Timeline"],
  },
  {
    regex: /[^.!?\n]*\bcheckout flow\b[^.!?\n]*/i,
    title: "Checkout Flow Redesign",
    requirementType: "Scope Boundary",
    explanation: "The scope explicitly centers on redesigning the checkout flow.",
    priority: "HIGH",
    impactAreas: ["Scope"],
  },
  {
    regex: /[^.!?\n]*\bpredict customer churn\b[^.!?\n]*/i,
    title: "Customer Churn Prediction Model",
    requirementType: "Functional",
    explanation: "The client explicitly wants an AI model that predicts customer churn.",
    priority: "HIGH",
    impactAreas: ["Scope", "Implementation"],
  },
  {
    regex: /[^.!?\n]*\bcsv reports?\b[^.!?\n]*/i,
    title: "Existing CSV Data Source",
    requirementType: "Dependency",
    explanation: "The client states they already export monthly CSV reports from their CRM.",
    priority: "HIGH",
    impactAreas: ["Implementation"],
  },
  {
    regex: /[^.!?\n]*\bdashboard\b[^.!?\n]*/i,
    title: "Dashboard Interface",
    requirementType: "Functional",
    explanation: "The client explicitly requested a dashboard view.",
    priority: "HIGH",
    impactAreas: ["Scope", "Implementation"],
  },
  {
    regex: /[^.!?\n]*\bclient portal\b[^.!?\n]*/i,
    title: "Client Portal",
    requirementType: "Functional",
    explanation: "The client explicitly requested a client portal.",
    priority: "HIGH",
    impactAreas: ["Scope", "Implementation"],
  },
  {
    regex: /[^.!?\n]*\bview invoices?\b[^.!?\n]*/i,
    title: "Invoice Viewing",
    requirementType: "Functional",
    explanation: "Customers need to view invoices inside the portal.",
    priority: "HIGH",
    impactAreas: ["Scope", "Implementation"],
  },
  {
    regex: /[^.!?\n]*\brest api\b[^.!?\n]*/i,
    title: "Existing Backend REST API Integration",
    requirementType: "Technical Constraint",
    explanation: "The request specifies connecting to an existing backend REST API.",
    priority: "HIGH",
    impactAreas: ["Implementation", "Cost"],
  },
  {
    regex: /[^.!?\n]*\blanding page\b[^.!?\n]*/i,
    title: "Public Landing Page",
    requirementType: "Functional",
    explanation: "The client explicitly requested a public landing page describing their firm.",
    priority: "MEDIUM",
    impactAreas: ["Scope"],
  },
  {
    regex: /[^.!?\n]*\bexisting member list\b[^.!?\n]*/i,
    title: "Existing Member List Integration",
    requirementType: "Dependency",
    explanation: "The request mentions integrating with an existing member list, though the format/API is not specified.",
    priority: "HIGH",
    status: "UNCLEAR",
    suggestedQuestion:
      "What system currently stores your member list, and does it provide an API or export format?",
    impactAreas: ["Implementation", "Cost", "Timeline"],
  },
  {
    regex: /[^.!?\n]*\b(before next quarter|next month|next week)\b[^.!?\n]*/i,
    title: "Target Delivery Window",
    requirementType: "Timeline",
    explanation: "A broad delivery window is mentioned, but no exact milestone date is provided.",
    priority: "HIGH",
    status: "UNCLEAR",
    suggestedQuestion: "What exact calendar date defines the delivery deadline?",
    impactAreas: ["Timeline"],
  },
];

interface MissingTemplate {
  title: string;
  requirementType: Finding["requirementType"];
  explanation: string;
  priority: Priority;
  question: string;
  impactAreas: ImpactArea[];
  skipIfRegex?: RegExp;
}

const MISSING_BY_CATEGORY: Record<ProjectCategory, MissingTemplate[]> = {
  "Website Development": [
    {
      title: "Page Count & Sitemap",
      requirementType: "Scope Boundary",
      explanation:
        "The original request does not specify the complete number of pages or sections required.",
      priority: "HIGH",
      question: "How many total pages should the website include (e.g., single-page vs multi-page)?",
      impactAreas: ["Scope", "Cost", "Timeline"],
    },
    {
      title: "Content & Asset Ownership",
      requirementType: "Responsibility",
      explanation:
        "The request does not state who will provide written copy, photos, logos, and brand assets.",
      priority: "HIGH",
      question: "Will you provide all copy, images, and brand assets, or should we scope content creation?",
      impactAreas: ["Scope", "Timeline", "Cost"],
    },
    {
      title: "Hosting & Domain Responsibility",
      requirementType: "Responsibility",
      explanation:
        "The original request does not specify who will purchase, configure, and maintain hosting and the domain.",
      priority: "MEDIUM",
      question: "Do you already have a domain and hosting provider, or would you like us to set that up under your account?",
      impactAreas: ["Implementation", "Cost"],
      skipIfRegex: /\b(hosting|domain|vercel|netlify)\b/i,
    },
    {
      title: "Target Launch Date & Budget",
      requirementType: "Timeline",
      explanation: "No concrete launch date or budget range is stated in the message.",
      priority: "HIGH",
      question: "What is your target launch date and approximate budget range?",
      impactAreas: ["Timeline", "Cost"],
    },
  ],
  "Web Application": [
    {
      title: "User Roles & Authentication",
      requirementType: "Functional",
      explanation:
        "The request does not specify how users authenticate or what distinct permission roles exist.",
      priority: "HIGH",
      question: "Which user roles are needed (e.g., admin vs client), and how should users sign in?",
      impactAreas: ["Scope", "Implementation", "Cost"],
    },
    {
      title: "API Documentation & Access",
      requirementType: "Dependency",
      explanation:
        "The request does not provide API specs, sandbox credentials, or ownership of backend changes.",
      priority: "HIGH",
      question: "Do you have API documentation and a staging environment available for integration?",
      impactAreas: ["Implementation", "Timeline"],
    },
    {
      title: "Hosting & Deployment Ownership",
      requirementType: "Responsibility",
      explanation:
        "The message does not clarify who will own cloud infrastructure, environments, and ongoing maintenance.",
      priority: "MEDIUM",
      question: "Which cloud platform should host the application, and who will own production accounts?",
      impactAreas: ["Implementation", "Cost"],
    },
    {
      title: "MVP Acceptance Criteria",
      requirementType: "Acceptance Criteria",
      explanation: "No measurable sign-off criteria are defined for completing the project.",
      priority: "MEDIUM",
      question: "What must be working end-to-end for you to consider version 1 complete?",
      impactAreas: ["Scope", "Timeline"],
    },
  ],
  "Mobile Application": [
    {
      title: "Native vs Cross-Platform Approach",
      requirementType: "Technical Constraint",
      explanation:
        "The request does not specify whether native apps (Swift/Kotlin) or cross-platform (React Native/Flutter) is preferred.",
      priority: "HIGH",
      question: "Do you prefer a cross-platform build (e.g., React Native/Flutter) or separate native apps?",
      impactAreas: ["Cost", "Timeline", "Implementation"],
    },
    {
      title: "App Store Account Ownership",
      requirementType: "Responsibility",
      explanation:
        "The original request does not specify who owns the Apple Developer and Google Play accounts for publishing.",
      priority: "MEDIUM",
      question: "Will you handle App Store and Play Store publishing under your accounts, or should we assist?",
      impactAreas: ["Timeline", "Implementation"],
    },
    {
      title: "Backend & Payment Responsibility",
      requirementType: "Dependency",
      explanation:
        "Booking classes does not clarify whether an existing backend handles scheduling or whether payments are involved.",
      priority: "HIGH",
      question: "Will bookings be processed in an existing system, and should members pay inside the app or only reserve spots?",
      impactAreas: ["Scope", "Cost", "Implementation"],
    },
    {
      title: "Target Release Date",
      requirementType: "Timeline",
      explanation: "No firm release milestone or beta testing window is stated.",
      priority: "HIGH",
      question: "What target date are you aiming for, and do you plan to run a beta with members first?",
      impactAreas: ["Timeline"],
    },
  ],
  "UI/UX Design": [
    {
      title: "Screen Count & States",
      requirementType: "Scope Boundary",
      explanation:
        "The original request does not list the exact number of screens, edge states (empty/error/loading), or breakpoints.",
      priority: "HIGH",
      question: "How many unique screens and key states (e.g., error, empty, confirmation) should be included?",
      impactAreas: ["Scope", "Cost", "Timeline"],
    },
    {
      title: "Existing Brand Guidelines",
      requirementType: "Dependency",
      explanation:
        "The message does not state whether an existing design system, logo, typography, or component library must be followed.",
      priority: "MEDIUM",
      question: "Do you have existing brand guidelines or a Figma component library we should build on?",
      impactAreas: ["Scope", "Timeline"],
    },
    {
      title: "Revision Rounds & Sign-Off",
      requirementType: "Acceptance Criteria",
      explanation:
        "No number of feedback rounds or approval owner is mentioned.",
      priority: "MEDIUM",
      question: "How many revision rounds do you expect, and who has final sign-off on designs?",
      impactAreas: ["Timeline", "Cost"],
    },
  ],
  "Graphic & Brand Design": [
    {
      title: "Deliverable Formats & Dimensions",
      requirementType: "Deliverable",
      explanation: "The request does not list required file formats (SVG, PNG, print-ready PDF) or sizes.",
      priority: "HIGH",
      question: "Which final file formats and dimensions do you need delivered?",
      impactAreas: ["Scope", "Cost"],
    },
    {
      title: "Concept & Revision Count",
      requirementType: "Scope Boundary",
      explanation: "No number of initial design concepts or revision rounds is specified.",
      priority: "MEDIUM",
      question: "How many initial concepts and revision rounds should we plan for?",
      impactAreas: ["Cost", "Timeline"],
    },
  ],
  "Backend & API": [
    {
      title: "API Contracts & Data Schema",
      requirementType: "Technical Constraint",
      explanation: "No endpoints, request/response schemas, or existing database details are provided.",
      priority: "HIGH",
      question: "Can you share the target endpoints, expected payloads, and current database schema?",
      impactAreas: ["Scope", "Implementation"],
    },
    {
      title: "Traffic, Latency & Auth Requirements",
      requirementType: "Non-Functional",
      explanation: "Expected scale, latency targets, and authentication mechanism are not stated.",
      priority: "HIGH",
      question: "What request volume do you expect, and how should API consumers authenticate?",
      impactAreas: ["Implementation", "Cost"],
    },
  ],
  "AI/ML & Data Science": [
    {
      title: "Dataset Volume, Columns & Labeling",
      requirementType: "Dependency",
      explanation:
        "While CSV exports are mentioned, the row count, historical duration, available features, and churn label definition are missing.",
      priority: "HIGH",
      question: "How many months and rows of historical data are in the CSVs, and how do you currently define a 'churned' customer?",
      impactAreas: ["Scope", "Implementation", "Timeline"],
    },
    {
      title: "Evaluation Metric & Success Threshold",
      requirementType: "Acceptance Criteria",
      explanation:
        "No measurable model metric (e.g., recall, precision, ROC-AUC) or minimum acceptable baseline is specified.",
      priority: "HIGH",
      question: "Which evaluation metric matters most (e.g., catching more at-risk customers vs minimizing false alarms), and what is your current baseline?",
      impactAreas: ["Scope", "Implementation"],
    },
    {
      title: "Data Privacy & Hosting Constraints",
      requirementType: "Technical Constraint",
      explanation:
        "The request does not state whether customer data contains PII or where the model and dashboard may be hosted.",
      priority: "HIGH",
      question: "Does the CRM data include personally identifiable information (PII), and are there restrictions on cloud hosting?",
      impactAreas: ["Implementation", "Cost"],
    },
    {
      title: "Dashboard Audience & Refresh Cadence",
      requirementType: "Functional",
      explanation:
        "It is unclear who uses the dashboard and whether predictions run monthly, weekly, or on demand.",
      priority: "MEDIUM",
      question: "Who will view the insights dashboard, and should churn scores update monthly with each CSV export or in real time?",
      impactAreas: ["Scope", "Implementation"],
    },
  ],
  "Software/Desktop Development": [
    {
      title: "Target Operating Systems",
      requirementType: "Technical Constraint",
      explanation: "No operating systems (Windows, macOS, Linux) or architecture targets are stated.",
      priority: "HIGH",
      question: "Which operating systems and versions need to be supported?",
      impactAreas: ["Scope", "Cost", "Timeline"],
    },
    {
      title: "Distribution & Updates",
      requirementType: "Deliverable",
      explanation: "Installer format, code-signing, and update requirements are not defined.",
      priority: "MEDIUM",
      question: "How will users install and update the software (installer, app store, internal IT push)?",
      impactAreas: ["Implementation", "Cost"],
    },
  ],
  Other: [
    {
      title: "Project Type & Concrete Deliverables",
      requirementType: "Deliverable",
      explanation:
        "The request does not define what specific product, platform, or deliverables are expected.",
      priority: "HIGH",
      question: "What specific deliverables should we build (e.g., marketing website, web app, mobile app, or design prototype)?",
      impactAreas: ["Scope", "Cost", "Timeline"],
    },
    {
      title: "Target Audience & Primary Goal",
      requirementType: "Scope Boundary",
      explanation: "No target users or measurable business outcome are specified.",
      priority: "HIGH",
      question: "Who is this for, and what is the single main action or outcome it must achieve?",
      impactAreas: ["Scope"],
    },
    {
      title: "Timeline & Budget Range",
      requirementType: "Budget",
      explanation: "No target completion date or budget range is stated.",
      priority: "HIGH",
      question: "What is your ideal completion date and approximate budget range?",
      impactAreas: ["Timeline", "Cost"],
    },
  ],
};

function buildTitle(text: string, category: ProjectCategory): string {
  const lower = text.toLowerCase();
  if (lower.includes("churn")) return "Customer Churn Prediction & Dashboard";
  if (lower.includes("checkout flow")) return "Checkout Flow UI/UX Redesign";
  if (lower.includes("gym") && lower.includes("book")) return "Gym Class Booking Mobile App";
  if (lower.includes("client portal")) return "Client Portal & REST API Integration";
  if (lower.includes("contact form") && lower.includes("homepage")) return "Business Website Brief";
  if (lower.includes("online platform")) return "Startup Platform (Scope Undefined)";
  return `${category} Project Brief`;
}

export function runDemoAnalysis(
  requestText: string,
  requestedCategory: ProjectCategory | undefined,
  categoryMode: "auto" | "manual",
  demoReason = "Demo Mode is active. Findings are generated by BriefReady's local rule-based preview engine — configure GEMINI_API_KEY or OPENAI_API_KEY for full live AI analysis."
): AnalysisResult {
  const cleaned = requestText.trim();
  const autoDetected = detectProjectCategory(cleaned);
  const resolvedCategory: ProjectCategory =
    categoryMode === "manual" && requestedCategory
      ? requestedCategory
      : autoDetected.suggestedCategory ?? requestedCategory ?? "Other";

  const findings: Finding[] = [];
  const usedTitles = new Set<string>();

  // 1. Extract explicit signals strictly verified against source text
  for (const sig of EXPLICIT_SIGNALS) {
    const match = cleaned.match(sig.regex);
    if (!match) continue;
    if (usedTitles.has(sig.title)) continue;
    usedTitles.add(sig.title);

    const rawClause = match[0].trim().replace(/^[,;:\s]+|[,;:\s]+$/g, "");
    const verification = verifyEvidenceQuote(rawClause, cleaned);
    if (!verification.verified || !verification.matchedQuote) continue;

    const status = sig.status ?? "CONFIRMED";
    findings.push({
      id: generateId("f"),
      title: sig.title,
      requirementType: sig.requirementType,
      status,
      originalStatus: status,
      explanation: sig.explanation,
      evidenceQuote: verification.matchedQuote,
      verifiedQuote: verification.matchedQuote,
      evidenceVerification: "verified",
      sourceType: "Original Request",
      priority: sig.priority,
      whyClassified:
        status === "CONFIRMED"
          ? "Directly stated in the original client request with an exact verified phrase."
          : "Mentioned in the request, but key operational or technical details remain unsettled.",
      suggestedQuestion: sig.suggestedQuestion ?? null,
      impactAreas: sig.impactAreas,
      matchRange: verification.range,
    });
  }

  // Fallback sentence extraction if input is unfamiliar custom text with few pattern hits
  if (findings.length === 0) {
    const sentences = cleaned
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 10);

    for (const sentence of sentences.slice(0, 3)) {
      const hasVague = VAGUENESS_PATTERNS.some((vp) => vp.regex.test(sentence));
      const verification = verifyEvidenceQuote(sentence, cleaned);
      if (!verification.verified || !verification.matchedQuote) continue;
      const status: Finding["status"] = hasVague ? "UNCLEAR" : "CONFIRMED";
      findings.push({
        id: generateId("f"),
        title: hasVague ? "Broadly Stated Requirement" : "Explicit Client Statement",
        requirementType: "Functional",
        status,
        originalStatus: status,
        explanation: hasVague
          ? "This statement describes intent using subjective or imprecise language that needs measurable criteria."
          : "This statement appears explicitly in the client message.",
        evidenceQuote: verification.matchedQuote,
        verifiedQuote: verification.matchedQuote,
        evidenceVerification: "verified",
        sourceType: "Original Request",
        priority: "MEDIUM",
        whyClassified: hasVague
          ? "Contains subjective terms without concrete deliverables or acceptance thresholds."
          : "Quoted directly from the original request.",
        suggestedQuestion: hasVague
          ? "Could you clarify the concrete deliverables and measurable expectations for this part?"
          : null,
        impactAreas: ["Scope"],
        matchRange: verification.range,
      });
    }
  }

  // 2. Detect vagueness items strictly against source text (avoiding overlapping sub-matches like "soon" inside "as soon as possible")
  const vaguenessItems: VaguenessItem[] = [];
  for (const vp of VAGUENESS_PATTERNS) {
    const match = cleaned.match(vp.regex);
    if (!match) continue;
    const verification = verifyEvidenceQuote(match[0], cleaned);
    if (!verification.verified || !verification.matchedQuote) continue;

    if (
      verification.range &&
      vaguenessItems.some(
        (existing) =>
          existing.matchRange &&
          verification.range!.start < existing.matchRange.end &&
          verification.range!.end > existing.matchRange.start
      )
    ) {
      continue;
    }

    vaguenessItems.push({
      id: generateId("v"),
      phrase: verification.matchedQuote,
      verifiedInSource: true,
      whyAmbiguous: vp.whyAmbiguous,
      needsClarification: vp.needsClarification,
      suggestedQuestion: vp.suggestedQuestion,
      impactAreas: vp.impactAreas,
      priority: vp.priority,
      matchRange: verification.range,
    });
  }

  // Add top high-impact unclear items as UNCLEAR findings if not already covered
  for (const v of vaguenessItems.slice(0, 3)) {
    const title = `Ambiguous Term: "${v.phrase}"`;
    if (usedTitles.has(title)) continue;
    usedTitles.add(title);

    // Find containing clause for richer verified evidence
    const clauses = cleaned.split(/(?<=[.!?])\s+|\n+/);
    const containing =
      clauses.find((c) => c.toLowerCase().includes(v.phrase.toLowerCase()))?.trim() ||
      v.phrase;
    const ver = verifyEvidenceQuote(containing, cleaned);

    findings.push({
      id: generateId("f"),
      title,
      requirementType:
        /asap|soon|quarter/i.test(v.phrase)
          ? "Timeline"
          : /flexible/i.test(v.phrase)
            ? "Budget"
            : "Non-Functional",
      status: "UNCLEAR",
      originalStatus: "UNCLEAR",
      explanation: v.whyAmbiguous,
      evidenceQuote: ver.matchedQuote ?? v.phrase,
      verifiedQuote: ver.matchedQuote ?? v.phrase,
      evidenceVerification: ver.verified ? "verified" : "unverified",
      sourceType: "Original Request",
      priority: v.priority,
      whyClassified: `Contains the subjective phrase "${v.phrase}" with no measurable definition in the request.`,
      suggestedQuestion: v.suggestedQuestion,
      impactAreas: v.impactAreas,
      matchRange: ver.range ?? v.matchRange ?? null,
    });
  }

  // 3. Add category-specific MISSING decisions (never invent features)
  const missingTemplates = MISSING_BY_CATEGORY[resolvedCategory] ?? MISSING_BY_CATEGORY.Other;
  for (const mt of missingTemplates) {
    if (mt.skipIfRegex && mt.skipIfRegex.test(cleaned)) continue;
    if (usedTitles.has(mt.title)) continue;
    usedTitles.add(mt.title);
    findings.push({
      id: generateId("f"),
      title: mt.title,
      requirementType: mt.requirementType,
      status: "MISSING",
      originalStatus: "MISSING",
      explanation: mt.explanation,
      evidenceQuote: null,
      verifiedQuote: null,
      evidenceVerification: "not_applicable",
      sourceType: "Original Request",
      priority: mt.priority,
      whyClassified: `Not specified in the original request. Guided by the ${getCategoryConfig(resolvedCategory).shortLabel} checklist.`,
      suggestedQuestion: mt.question,
      impactAreas: mt.impactAreas,
      matchRange: null,
    });
  }

  // 4. Explicit assumptions avoided list
  const assumptionsAvoided: string[] = [];
  if (!/\bcms\b|\bwordpress\b|\bblog\b|\bedit content\b/i.test(cleaned)) {
    assumptionsAvoided.push(
      "Did not assume CMS or blog editing functionality because none was requested."
    );
  }
  if (!/\bpayment\b|\bstripe\b|\bpay\b|\bcheckout\b/i.test(cleaned)) {
    assumptionsAvoided.push(
      "Did not assume payment processing because no transaction flow was explicitly requested."
    );
  }
  if (!/\bseo\b|\bsearch engine\b/i.test(cleaned)) {
    assumptionsAvoided.push(
      "Did not assume an SEO campaign or metadata package because none was specified."
    );
  }
  if (!/\blogin\b|\bsign in\b|\buser account\b|\bportal\b/i.test(cleaned)) {
    assumptionsAvoided.push(
      "Did not assume user authentication or accounts because none were requested."
    );
  }

  const confirmedCount = findings.filter((f) => f.status === "CONFIRMED").length;
  const unclearCount = findings.filter((f) => f.status === "UNCLEAR").length;
  const missingCount = findings.filter((f) => f.status === "MISSING").length;

  return {
    id: generateId("analysis"),
    originalRequest: cleaned,
    projectTitle: buildTitle(cleaned, resolvedCategory),
    executiveSummary: `Extracted ${confirmedCount} confirmed requirement${confirmedCount === 1 ? "" : "s"}, ${unclearCount} unclear statement${unclearCount === 1 ? "" : "s"}, and ${missingCount} missing decision${missingCount === 1 ? "" : "s"} from the original request. All unresolved items remain marked "To be confirmed."`,
    category: resolvedCategory,
    categoryMode,
    categoryConfidence:
      categoryMode === "manual" ? "high" : autoDetected.confidence,
    categorySignals:
      categoryMode === "manual"
        ? [`Manually selected: ${resolvedCategory}`]
        : autoDetected.signals.length > 0
          ? autoDetected.signals
          : ["No strong automatic signals found"],
    analyzedAt: new Date().toISOString(),
    engineMode: "demo",
    modelName: "Local Demo Rule Engine",
    findings,
    vaguenessItems,
    assumptionsAvoided: assumptionsAvoided.slice(0, 4),
    unverifiedEvidenceCount: findings.filter(
      (f) => f.evidenceVerification === "unverified"
    ).length,
    isDemo: true,
    demoNotice: demoReason,
  };
}
