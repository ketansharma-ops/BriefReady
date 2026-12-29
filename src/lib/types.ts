import { z } from "zod";

export const PROJECT_CATEGORIES = [
  "Website Development",
  "Web Application",
  "Mobile Application",
  "UI/UX Design",
  "Graphic & Brand Design",
  "Backend & API",
  "AI/ML & Data Science",
  "Software/Desktop Development",
  "Other",
] as const;

export const ProjectCategorySchema = z.enum(PROJECT_CATEGORIES);
export type ProjectCategory = z.infer<typeof ProjectCategorySchema>;

export const FindingStatusSchema = z.enum(["CONFIRMED", "UNCLEAR", "MISSING"]);
export type FindingStatus = z.infer<typeof FindingStatusSchema>;

export const SourceTypeSchema = z.enum([
  "Original Request",
  "Client Clarification",
  "User Note",
]);
export type SourceType = z.infer<typeof SourceTypeSchema>;

export const PrioritySchema = z.enum(["HIGH", "MEDIUM", "LOW"]);
export type Priority = z.infer<typeof PrioritySchema>;

export const ImpactAreaSchema = z.enum([
  "Scope",
  "Cost",
  "Timeline",
  "Implementation",
]);
export type ImpactArea = z.infer<typeof ImpactAreaSchema>;

export const FindingTypeSchema = z.enum([
  "Functional",
  "Non-Functional",
  "Deliverable",
  "Technical Constraint",
  "Responsibility",
  "Dependency",
  "Timeline",
  "Budget",
  "Acceptance Criteria",
  "Scope Boundary",
]);
export type FindingType = z.infer<typeof FindingTypeSchema>;

export const EvidenceVerificationSchema = z.enum([
  "verified",
  "unverified",
  "not_applicable",
]);
export type EvidenceVerification = z.infer<typeof EvidenceVerificationSchema>;

export const RawFindingSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(160),
  requirementType: FindingTypeSchema.default("Functional"),
  status: FindingStatusSchema,
  explanation: z.string().min(1).max(600),
  evidenceQuote: z.string().nullable().default(null),
  sourceType: SourceTypeSchema.default("Original Request"),
  priority: PrioritySchema.default("MEDIUM"),
  whyClassified: z.string().min(1).max(500),
  suggestedQuestion: z.string().nullable().default(null),
  impactAreas: z.array(ImpactAreaSchema).default([]),
});

export const RawVaguenessItemSchema = z.object({
  id: z.string().min(1),
  phrase: z.string().min(1).max(180),
  whyAmbiguous: z.string().min(1).max(500),
  needsClarification: z.string().min(1).max(400),
  suggestedQuestion: z.string().min(1).max(320),
  impactAreas: z.array(ImpactAreaSchema).default(["Scope"]),
  priority: PrioritySchema.default("MEDIUM"),
});

export const RawAnalysisResponseSchema = z.object({
  detectedCategory: ProjectCategorySchema.optional(),
  categoryConfidence: z.enum(["high", "medium", "low"]).optional(),
  categorySignals: z.array(z.string()).max(6).optional(),
  projectTitle: z.string().min(1).max(120),
  executiveSummary: z.string().min(1).max(600),
  findings: z.array(RawFindingSchema).min(1).max(40),
  vaguenessItems: z.array(RawVaguenessItemSchema).max(20).default([]),
  assumptionsAvoided: z.array(z.string().max(240)).max(10).default([]),
});

export interface Finding {
  id: string;
  title: string;
  requirementType: FindingType;
  status: FindingStatus;
  originalStatus: FindingStatus;
  explanation: string;
  evidenceQuote: string | null;
  verifiedQuote: string | null;
  evidenceVerification: EvidenceVerification;
  sourceType: SourceType;
  priority: Priority;
  whyClassified: string;
  suggestedQuestion: string | null;
  impactAreas: ImpactArea[];
  clarificationAnswer?: string;
  clarificationUpdatedAt?: string;
  userNote?: string;
  matchRange?: { start: number; end: number } | null;
}

export interface VaguenessItem {
  id: string;
  phrase: string;
  verifiedInSource: boolean;
  whyAmbiguous: string;
  needsClarification: string;
  suggestedQuestion: string;
  impactAreas: ImpactArea[];
  priority: Priority;
  matchRange?: { start: number; end: number } | null;
}

export type AnalysisEngineMode = "live-gemini" | "live-openai" | "demo";

export interface AnalysisResult {
  id: string;
  originalRequest: string;
  projectTitle: string;
  executiveSummary: string;
  category: ProjectCategory;
  categoryMode: "auto" | "manual";
  categoryConfidence: "high" | "medium" | "low";
  categorySignals: string[];
  analyzedAt: string;
  engineMode: AnalysisEngineMode;
  modelName: string;
  findings: Finding[];
  vaguenessItems: VaguenessItem[];
  assumptionsAvoided: string[];
  unverifiedEvidenceCount: number;
  isDemo: boolean;
  demoNotice?: string;
}

export interface ClarificationEvent {
  id: string;
  timestamp: string;
  findingId: string;
  findingTitle: string;
  action: "answered" | "reclassified" | "note_added" | "brief_regenerated" | "brief_edited";
  fromStatus?: FindingStatus;
  toStatus?: FindingStatus;
  summary: string;
  sourceType: SourceType;
}

export interface BriefSectionItem {
  id: string;
  text: string;
  status: FindingStatus | "NOTE";
  sourceType: SourceType;
  findingId?: string;
  evidenceQuote?: string | null;
  removed?: boolean;
}

export interface BriefSection {
  id: string;
  number: string;
  title: string;
  description: string;
  items: BriefSectionItem[];
  customText: string;
  userNote: string;
  collapsed?: boolean;
}

export interface ProjectBrief {
  generatedAt: string;
  version: number;
  projectTitle: string;
  category: ProjectCategory;
  sections: BriefSection[];
}

export interface AnalysisApiStatus {
  liveAvailable: boolean;
  provider: "gemini" | "openai" | "none";
  model: string | null;
  envHint: string;
}

export const AnalyseRequestSchema = z.object({
  requestText: z
    .string()
    .trim()
    .min(8, "Please paste at least a short client message (minimum 8 characters).")
    .max(12000, "Client request is too long. Please keep it under 12,000 characters."),
  category: ProjectCategorySchema.optional(),
  categoryMode: z.enum(["auto", "manual"]).default("auto"),
  forceDemo: z.boolean().optional().default(false),
});

export const MAX_REQUEST_CHARS = 12000;
