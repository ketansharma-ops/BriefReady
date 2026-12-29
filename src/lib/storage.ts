import type {
  AnalysisResult,
  ClarificationEvent,
  ProjectBrief,
  ProjectCategory,
} from "./types";

const ONBOARDING_KEY = "briefready_onboarding_done_v1";
const DRAFT_KEY = "briefready_draft_v1";

export interface StoredDraft {
  requestText: string;
  categoryMode: "auto" | "manual";
  manualCategory: ProjectCategory | null;
  analysis: AnalysisResult | null;
  brief: ProjectBrief | null;
  activityLog: ClarificationEvent[];
  savedAt: string;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function hasCompletedOnboarding(): boolean {
  if (!isBrowser()) return true;
  try {
    return window.localStorage.getItem(ONBOARDING_KEY) === "1";
  } catch {
    return false;
  }
}

export function markOnboardingCompleted(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(ONBOARDING_KEY, "1");
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDraft(): StoredDraft | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredDraft;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveDraft(draft: StoredDraft): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function clearDraft(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore
  }
}
