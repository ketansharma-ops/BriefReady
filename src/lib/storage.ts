import type {
  AnalysisResult,
  BrandSettings,
  ClarificationEvent,
  ProjectBrief,
  ProjectCategory,
  SavedProject,
} from "./types";
import { DEFAULT_BRAND_SETTINGS } from "./types";

const ONBOARDING_KEY = "briefready_onboarding_done_v1";
const DRAFT_KEY = "briefready_draft_v1";
const PROJECTS_KEY = "briefready_projects_v1";
const BRANDING_KEY = "briefready_branding_v1";

export interface StoredDraft {
  activeProjectId?: string | null;
  requestText: string;
  categoryMode: "auto" | "manual";
  manualCategory: ProjectCategory | null;
  analysis: AnalysisResult | null;
  brief: ProjectBrief | null;
  briefHistory?: ProjectBrief[];
  activityLog: ClarificationEvent[];
  savedAt: string;
}

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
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

/* ---------- Feature #6: Saved Projects Library ---------- */
export function loadProjects(): SavedProject[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedProject[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((p) => p && typeof p.id === "string")
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
  } catch {
    return [];
  }
}

export function saveProjects(projects: SavedProject[]): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(
      PROJECTS_KEY,
      JSON.stringify(projects.slice(0, 25))
    );
    return true;
  } catch {
    return false;
  }
}

export function upsertProject(project: SavedProject): SavedProject[] {
  const existing = loadProjects();
  const idx = existing.findIndex((p) => p.id === project.id);
  const next =
    idx === -1
      ? [project, ...existing]
      : existing.map((p) => (p.id === project.id ? project : p));
  next.sort(
    (a, b) =>
      new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
  saveProjects(next);
  return next;
}

export function deleteProject(projectId: string): SavedProject[] {
  const next = loadProjects().filter((p) => p.id !== projectId);
  saveProjects(next);
  return next;
}

/* ---------- Feature #9: PDF & Branding Customization ---------- */
export function loadBranding(): BrandSettings {
  if (!isBrowser()) return { ...DEFAULT_BRAND_SETTINGS };
  try {
    const raw = window.localStorage.getItem(BRANDING_KEY);
    if (!raw) return { ...DEFAULT_BRAND_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<BrandSettings>;
    return {
      ...DEFAULT_BRAND_SETTINGS,
      ...(parsed && typeof parsed === "object" ? parsed : {}),
    };
  } catch {
    return { ...DEFAULT_BRAND_SETTINGS };
  }
}

export function saveBranding(settings: BrandSettings): boolean {
  if (!isBrowser()) return false;
  try {
    window.localStorage.setItem(BRANDING_KEY, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}
