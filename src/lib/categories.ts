import type { ProjectCategory } from "./types";

export interface CategoryConfig {
  id: ProjectCategory;
  shortLabel: string;
  description: string;
  keywords: Array<{ term: string; weight: number; label: string }>;
  checklist: string[];
}

export const CATEGORY_CONFIGS: CategoryConfig[] = [
  {
    id: "Website Development",
    shortLabel: "Website",
    description: "Marketing sites, business pages, portfolios, landing pages",
    keywords: [
      { term: "website", weight: 3, label: "website" },
      { term: "homepage", weight: 3, label: "homepage" },
      { term: "landing page", weight: 3, label: "landing page" },
      { term: "portfolio", weight: 2, label: "portfolio" },
      { term: "services section", weight: 2, label: "services section" },
      { term: "contact form", weight: 2, label: "contact form" },
      { term: "brochure", weight: 2, label: "brochure site" },
      { term: "webflow", weight: 2, label: "Webflow" },
      { term: "wordpress", weight: 2, label: "WordPress" },
      { term: "seo", weight: 1, label: "SEO" },
      { term: "pages", weight: 1, label: "pages" },
      { term: "business site", weight: 3, label: "business site" },
    ],
    checklist: [
      "Exact page count and sitemap structure",
      "Content ownership (copywriting, photography, icons)",
      "Domain registration and hosting responsibility",
      "Responsive breakpoints and target browsers",
      "Contact form destination and spam protection (only if a form is requested)",
      "Target launch date and review milestones",
      "Post-launch handover and maintenance responsibility",
    ],
  },
  {
    id: "Web Application",
    shortLabel: "Web App",
    description: "Interactive SaaS apps, dashboards, portals, multi-user web tools",
    keywords: [
      { term: "web app", weight: 4, label: "web app" },
      { term: "saas", weight: 4, label: "SaaS" },
      { term: "dashboard", weight: 3, label: "dashboard" },
      { term: "portal", weight: 3, label: "portal" },
      { term: "admin panel", weight: 3, label: "admin panel" },
      { term: "user accounts", weight: 3, label: "user accounts" },
      { term: "login", weight: 2, label: "login" },
      { term: "subscription", weight: 2, label: "subscription" },
      { term: "workflow", weight: 2, label: "workflow" },
      { term: "role-based", weight: 2, label: "role-based access" },
      { term: "web application", weight: 4, label: "web application" },
      { term: "booking system", weight: 3, label: "booking system" },
    ],
    checklist: [
      "User roles, permissions, and account lifecycle",
      "Core data entities and primary user workflows",
      "Authentication method (only if accounts are requested)",
      "Third-party integrations or payment providers (only if mentioned)",
      "Hosting, database, and environment ownership",
      "Performance expectations and concurrent usage",
      "MVP boundary versus later phases",
      "Acceptance criteria and testing expectations",
    ],
  },
  {
    id: "Mobile Application",
    shortLabel: "Mobile App",
    description: "iOS, Android, React Native, or Flutter mobile experiences",
    keywords: [
      { term: "mobile app", weight: 4, label: "mobile app" },
      { term: "ios", weight: 3, label: "iOS" },
      { term: "android", weight: 3, label: "Android" },
      { term: "iphone", weight: 3, label: "iPhone" },
      { term: "app store", weight: 3, label: "App Store" },
      { term: "play store", weight: 3, label: "Play Store" },
      { term: "flutter", weight: 4, label: "Flutter" },
      { term: "react native", weight: 4, label: "React Native" },
      { term: "push notification", weight: 2, label: "push notifications" },
      { term: "offline", weight: 2, label: "offline support" },
      { term: "mobile application", weight: 4, label: "mobile application" },
    ],
    checklist: [
      "Target platforms (iOS, Android, or both) and minimum OS versions",
      "Native vs cross-platform preference or constraint",
      "App Store / Play Store submission account ownership",
      "Offline behavior and local data sync requirements",
      "Device permissions or hardware APIs (camera, GPS, notifications) if relevant",
      "Backend/API availability and who builds it",
      "Target release timeline and beta testing group",
    ],
  },
  {
    id: "UI/UX Design",
    shortLabel: "UI/UX",
    description: "Wireframes, prototypes, Figma systems, usability redesigns",
    keywords: [
      { term: "ui/ux", weight: 4, label: "UI/UX" },
      { term: "ui design", weight: 4, label: "UI design" },
      { term: "ux", weight: 3, label: "UX" },
      { term: "figma", weight: 4, label: "Figma" },
      { term: "wireframe", weight: 3, label: "wireframes" },
      { term: "prototype", weight: 3, label: "prototype" },
      { term: "design system", weight: 3, label: "design system" },
      { term: "redesign", weight: 2, label: "redesign" },
      { term: "user flow", weight: 3, label: "user flow" },
      { term: "usability", weight: 2, label: "usability" },
      { term: "mockup", weight: 2, label: "mockups" },
    ],
    checklist: [
      "Exact list of screens, states, and responsive variants",
      "Deliverable format (wireframes, hi-fi mockups, interactive prototype, design system)",
      "Existing brand guidelines, typography, and assets provided",
      "Whether UX research or user testing is included",
      "Number of revision rounds and stakeholder sign-off process",
      "Developer handoff expectations and file ownership",
    ],
  },
  {
    id: "Graphic & Brand Design",
    shortLabel: "Brand & Graphic",
    description: "Logos, visual identities, packaging, decks, marketing collateral",
    keywords: [
      { term: "logo", weight: 4, label: "logo" },
      { term: "brand identity", weight: 4, label: "brand identity" },
      { term: "branding", weight: 3, label: "branding" },
      { term: "poster", weight: 3, label: "poster" },
      { term: "flyer", weight: 3, label: "flyer" },
      { term: "brochure design", weight: 3, label: "brochure design" },
      { term: "packaging", weight: 3, label: "packaging" },
      { term: "color palette", weight: 2, label: "color palette" },
      { term: "brand guidelines", weight: 3, label: "brand guidelines" },
      { term: "pitch deck", weight: 3, label: "pitch deck" },
      { term: "social media graphics", weight: 3, label: "social media graphics" },
    ],
    checklist: [
      "Exact deliverable list and dimensions/formats (SVG, PNG, PDF, print-ready)",
      "Number of initial concepts and included revision rounds",
      "Target audience, positioning, and visual references",
      "Print vs digital color profiles and bleed requirements",
      "Font licensing and stock asset ownership",
      "Usage rights and final source-file handover",
    ],
  },
  {
    id: "Backend & API",
    shortLabel: "Backend / API",
    description: "REST/GraphQL APIs, integrations, microservices, databases, ETL",
    keywords: [
      { term: "api", weight: 3, label: "API" },
      { term: "backend", weight: 4, label: "backend" },
      { term: "rest", weight: 2, label: "REST" },
      { term: "graphql", weight: 4, label: "GraphQL" },
      { term: "webhook", weight: 3, label: "webhooks" },
      { term: "database", weight: 2, label: "database" },
      { term: "postgres", weight: 3, label: "PostgreSQL" },
      { term: "microservice", weight: 3, label: "microservice" },
      { term: "endpoint", weight: 3, label: "endpoints" },
      { term: "integration", weight: 2, label: "integration" },
      { term: "rate limit", weight: 2, label: "rate limiting" },
    ],
    checklist: [
      "Required endpoints, data contracts, and error semantics",
      "Authentication, authorization, and rate-limiting expectations",
      "Expected request volume, latency targets, and SLA",
      "Existing database schema or migration responsibilities",
      "Third-party API credentials, sandbox access, and ownership",
      "Hosting, CI/CD, logging, and monitoring handover",
      "Documentation format (e.g., OpenAPI/Swagger) and test coverage",
    ],
  },
  {
    id: "AI/ML & Data Science",
    shortLabel: "AI/ML & Data",
    description: "Models, RAG, analytics pipelines, forecasting, NLP, computer vision",
    keywords: [
      { term: "machine learning", weight: 4, label: "machine learning" },
      { term: "ai model", weight: 4, label: "AI model" },
      { term: "llm", weight: 4, label: "LLM" },
      { term: "rag", weight: 4, label: "RAG" },
      { term: "dataset", weight: 3, label: "dataset" },
      { term: "prediction", weight: 3, label: "prediction" },
      { term: "forecast", weight: 3, label: "forecasting" },
      { term: "chatbot", weight: 2, label: "chatbot" },
      { term: "nlp", weight: 4, label: "NLP" },
      { term: "computer vision", weight: 4, label: "computer vision" },
      { term: "analytics", weight: 2, label: "analytics" },
      { term: "recommendation", weight: 3, label: "recommendation" },
      { term: "sentiment", weight: 3, label: "sentiment analysis" },
      { term: "data science", weight: 4, label: "data science" },
      { term: "train a model", weight: 4, label: "model training" },
    ],
    checklist: [
      "Data availability, volume, format, and labeling status",
      "Data privacy, compliance, and retention constraints",
      "Measurable evaluation metrics and success threshold",
      "Baseline or current benchmark for comparison",
      "Inference latency, throughput, and deployment environment",
      "Model monitoring, retraining, and human-in-the-loop fallback",
      "Budget for compute or third-party model API usage",
    ],
  },
  {
    id: "Software/Desktop Development",
    shortLabel: "Desktop / Software",
    description: "Windows/macOS/Linux apps, CLI tools, automation scripts, internal tools",
    keywords: [
      { term: "desktop", weight: 4, label: "desktop app" },
      { term: "windows", weight: 2, label: "Windows" },
      { term: "macos", weight: 2, label: "macOS" },
      { term: "linux", weight: 2, label: "Linux" },
      { term: "electron", weight: 4, label: "Electron" },
      { term: "cli", weight: 3, label: "CLI" },
      { term: "executable", weight: 3, label: "executable" },
      { term: "installer", weight: 3, label: "installer" },
      { term: "automation script", weight: 3, label: "automation script" },
      { term: "local software", weight: 4, label: "local software" },
    ],
    checklist: [
      "Target operating systems and architecture requirements",
      "Distribution method (installer, portable binary, app store)",
      "Auto-update and code-signing responsibility",
      "Local storage, file formats, and hardware integrations",
      "Offline operation vs network dependencies",
      "Testing environment and long-term maintenance plan",
    ],
  },
  {
    id: "Other",
    shortLabel: "Other",
    description: "Mixed-scope, consulting, or non-standard client engagements",
    keywords: [],
    checklist: [
      "Concrete deliverables and measurable outcome",
      "In-scope vs out-of-scope boundaries",
      "Input materials and client dependencies",
      "Timeline, milestones, and review process",
      "Budget or pricing structure",
      "Acceptance criteria and handover responsibilities",
    ],
  },
];

export function getCategoryConfig(category: ProjectCategory): CategoryConfig {
  return (
    CATEGORY_CONFIGS.find((c) => c.id === category) ||
    CATEGORY_CONFIGS[CATEGORY_CONFIGS.length - 1]
  );
}

export interface AutoDetectResult {
  suggestedCategory: ProjectCategory | null;
  confidence: "high" | "medium" | "low";
  signals: string[];
  ambiguous: boolean;
  runnerUp?: ProjectCategory | null;
  reason: string;
}

export function detectProjectCategory(text: string): AutoDetectResult {
  const cleaned = text.trim();
  if (cleaned.length < 10) {
    return {
      suggestedCategory: null,
      confidence: "low",
      signals: [],
      ambiguous: true,
      reason: "Paste more of the client message so category signals can be detected.",
    };
  }

  const lower = cleaned.toLowerCase();
  const scores: Array<{
    category: ProjectCategory;
    score: number;
    signals: string[];
  }> = [];

  for (const cfg of CATEGORY_CONFIGS) {
    if (cfg.id === "Other") continue;
    let score = 0;
    const matchedSignals: string[] = [];

    for (const kw of cfg.keywords) {
      const escaped = kw.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`\\b${escaped}\\b`, "i");
      if (regex.test(lower)) {
        score += kw.weight;
        matchedSignals.push(kw.label);
      }
    }

    if (score > 0) {
      scores.push({ category: cfg.id, score, signals: matchedSignals });
    }
  }

  scores.sort((a, b) => b.score - a.score);

  if (scores.length === 0) {
    return {
      suggestedCategory: null,
      confidence: "low",
      signals: [],
      ambiguous: true,
      reason:
        "No clear category signals were found. Please select a category manually instead of letting us guess.",
    };
  }

  const top = scores[0];
  const second = scores[1];
  const closeTie =
    second && top.score - second.score <= 2 && second.score >= 3;

  if (closeTie) {
    return {
      suggestedCategory: top.category,
      runnerUp: second.category,
      confidence: "low",
      signals: [...top.signals.slice(0, 3), ...second.signals.slice(0, 2)],
      ambiguous: true,
      reason: `Signals overlap between ${top.category} and ${second.category}. Please confirm the primary category.`,
    };
  }

  const confidence: "high" | "medium" | "low" =
    top.score >= 6 ? "high" : top.score >= 3 ? "medium" : "low";

  return {
    suggestedCategory: top.category,
    runnerUp: second?.category ?? null,
    confidence,
    signals: top.signals.slice(0, 5),
    ambiguous: confidence === "low",
    reason:
      confidence === "low"
        ? `Weak signal for ${top.category}. Confirm or select a better match.`
        : `Detected from ${top.signals
            .slice(0, 4)
            .map((s) => `"${s}"`)
            .join(", ")}.`,
  };
}
