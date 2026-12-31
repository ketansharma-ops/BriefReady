"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  FolderOpen,
  Plus,
  Trash2,
  Pencil,
  Check,
  Clock,
  FileText,
} from "lucide-react";
import type { SavedProject } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";

interface SavedProjectsDrawerProps {
  open: boolean;
  projects: SavedProject[];
  activeProjectId: string | null;
  onClose: () => void;
  onOpenProject: (project: SavedProject) => void;
  onNewProject: () => void;
  onSaveCurrent: () => void;
  onRenameProject: (id: string, newName: string) => void;
  onDeleteProject: (id: string) => void;
  canSaveCurrent: boolean;
}

export function SavedProjectsDrawer({
  open,
  projects,
  activeProjectId,
  onClose,
  onOpenProject,
  onNewProject,
  onSaveCurrent,
  onRenameProject,
  onDeleteProject,
  canSaveCurrent,
}: SavedProjectsDrawerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="projects-drawer-title"
      className="fixed inset-0 z-[82] flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[var(--br-bg)] border-l border-[var(--br-border-strong)] flex flex-col animate-br-slide-in shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] px-5 py-4 flex items-center justify-between border-b-2 border-[var(--br-accent)]">
          <div className="flex items-center gap-2.5">
            <FolderOpen className="w-4 h-4 text-[var(--br-accent)]" />
            <div>
              <h3 id="projects-drawer-title" className="font-display text-lg text-white leading-none">
                Saved Projects
              </h3>
              <p className="text-[11px] text-[var(--br-dark-muted)] mt-0.5">
                {projects.length} stored locally in this browser
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved projects"
            className="p-1.5 text-[var(--br-dark-muted)] hover:text-white border border-[var(--br-dark-border)] hover:border-[var(--br-accent)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[var(--br-border)] flex items-center gap-2 bg-[var(--br-surface)]">
          <button
            type="button"
            onClick={() => {
              onNewProject();
              onClose();
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            New Blank Project
          </button>
          <button
            type="button"
            disabled={!canSaveCurrent}
            onClick={onSaveCurrent}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 border border-[var(--br-border-strong)] bg-[var(--br-card)] hover:bg-[var(--br-card-hover)] disabled:opacity-40 text-xs font-semibold text-[var(--br-ink)] cursor-pointer transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Save Current
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {projects.length === 0 ? (
            <div className="p-8 text-center border border-dashed border-[var(--br-border)] bg-[var(--br-surface)] space-y-2">
              <FolderOpen className="w-7 h-7 text-[var(--br-muted)] mx-auto" />
              <p className="text-sm font-semibold text-[var(--br-ink)]">
                No saved projects yet
              </p>
              <p className="text-xs text-[var(--br-muted)] leading-relaxed">
                Whenever you run an analysis, BriefReady automatically saves it
                here so you can switch between client briefs anytime.
              </p>
            </div>
          ) : (
            projects.map((p) => {
              const isActive = p.id === activeProjectId;
              const isEditing = editingId === p.id;
              const confirmed =
                p.analysis?.findings.filter((f) => f.status === "CONFIRMED")
                  .length ?? 0;
              const open =
                p.analysis?.findings.filter((f) => f.status !== "CONFIRMED")
                  .length ?? 0;

              return (
                <div
                  key={p.id}
                  className={cn(
                    "border p-3.5 transition-colors bg-[var(--br-surface)] space-y-2.5",
                    isActive
                      ? "border-[var(--br-accent)] border-l-[3px]"
                      : "border-[var(--br-border)] hover:border-[var(--br-border-strong)]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5 flex-1">
                        <input
                          type="text"
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && draftName.trim()) {
                              onRenameProject(p.id, draftName.trim());
                              setEditingId(null);
                            }
                          }}
                          autoFocus
                          className="flex-1 bg-[var(--br-bg)] border border-[var(--br-accent)] px-2 py-1 text-xs font-semibold focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (draftName.trim()) {
                              onRenameProject(p.id, draftName.trim());
                            }
                            setEditingId(null);
                          }}
                          aria-label="Save name"
                          className="p-1 bg-[var(--br-accent)] text-white cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenProject(p);
                          onClose();
                        }}
                        className="text-left flex-1 min-w-0 cursor-pointer group"
                      >
                        <p className="text-sm font-semibold text-[var(--br-ink)] group-hover:text-[var(--br-accent)] truncate">
                          {p.name}
                        </p>
                        <p className="text-[11px] text-[var(--br-muted)] mt-0.5 flex items-center gap-1.5">
                          <Clock className="w-3 h-3" />
                          {formatRelativeTime(p.updatedAt)}
                          {p.brief ? ` · Brief v${p.brief.version}` : ""}
                        </p>
                      </button>
                    )}

                    {!isEditing && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(p.id);
                            setDraftName(p.name);
                          }}
                          aria-label="Rename project"
                          className="p-1 text-[var(--br-muted)] hover:text-[var(--br-ink)] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteProject(p.id)}
                          aria-label="Delete project"
                          className="p-1 text-[var(--br-muted)] hover:text-[var(--br-accent)] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--br-border)] text-[11px]">
                    <span className="text-[var(--br-ink-2)] font-medium truncate">
                      {p.analysis?.category || p.manualCategory || "Draft"}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      {p.analysis && (
                        <>
                          <span className="text-[var(--br-accent)] font-semibold">
                            {confirmed} conf.
                          </span>
                          <span className="text-[var(--br-muted)]">
                            {open} open
                          </span>
                        </>
                      )}
                      {isActive && (
                        <span className="px-1.5 py-0.5 bg-[var(--br-accent-soft)] text-[var(--br-accent)] font-semibold uppercase text-[10px]">
                          Active
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-3.5 border-t border-[var(--br-border)] bg-[var(--br-card)] text-[11px] text-[var(--br-muted)] leading-relaxed">
          Up to 25 client projects are kept locally in your browser. Clearing site
          data removes saved projects.
        </div>
      </div>
    </div>
  );
}
