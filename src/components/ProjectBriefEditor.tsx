"use client";

import React, { useState } from "react";
import {
  Copy,
  RefreshCw,
  Trash2,
  RotateCcw,
  Plus,
  Pencil,
  Check,
  StickyNote,
} from "lucide-react";
import { briefToPlainText } from "@/lib/brief-builder";
import type { ProjectBrief } from "@/lib/types";
import { cn, copyToClipboard, formatTimestamp } from "@/lib/utils";

interface ProjectBriefEditorProps {
  brief: ProjectBrief;
  onUpdateBrief: (updated: ProjectBrief) => void;
  onRegenerate: () => void;
  onNotify: (msg: string, tone?: "success" | "info" | "error") => void;
}

export function ProjectBriefEditor({
  brief,
  onUpdateBrief,
  onRegenerate,
  onNotify,
}: ProjectBriefEditorProps) {
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [openNoteSectionId, setOpenNoteSectionId] = useState<string | null>(null);

  const handleCopyBrief = async () => {
    const ok = await copyToClipboard(briefToPlainText(brief));
    onNotify(
      ok
        ? "Entire project brief copied to clipboard."
        : "Unable to copy project brief.",
      ok ? "success" : "error"
    );
  };

  const updateSection = (
    sectionId: string,
    updater: (s: ProjectBrief["sections"][number]) => ProjectBrief["sections"][number]
  ) => {
    onUpdateBrief({
      ...brief,
      sections: brief.sections.map((s) => (s.id === sectionId ? updater(s) : s)),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[var(--br-border)]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="label-meta text-[var(--br-accent)]">
              Editable Project Brief · v{brief.version}
            </span>
            <span className="text-xs text-[var(--br-muted)]">
              Updated {formatTimestamp(brief.generatedAt)}
            </span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl leading-tight text-[var(--br-ink)]">
            {brief.projectTitle}
          </h3>
          <p className="text-sm text-[var(--br-ink-2)]">
            Unresolved decisions remain explicitly marked{" "}
            <strong className="text-[var(--br-ink)]">&ldquo;To be confirmed.&rdquo;</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onRegenerate}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--br-card)] hover:bg-[var(--br-card-hover)] border border-[var(--br-border-strong)] text-xs font-semibold text-[var(--br-ink)] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync from Findings
          </button>
          <button
            type="button"
            onClick={handleCopyBrief}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--br-accent)] hover:bg-[var(--br-accent-hover)] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy Entire Brief
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {brief.sections.map((section) => {
          const activeCount = section.items.filter((i) => !i.removed).length;
          const removedCount = section.items.length - activeCount;

          return (
            <div
              key={section.id}
              className="border border-[var(--br-border)] bg-[var(--br-surface)]"
            >
              <div className="px-4 sm:px-6 py-3.5 bg-[var(--br-card)] border-b border-[var(--br-border)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-3">
                  <span className="text-xs font-bold tabular-nums text-[var(--br-accent)]">
                    {section.number}
                  </span>
                  <div>
                    <h4 className="font-sans text-base font-semibold leading-snug text-[var(--br-ink)]">
                      {section.title}
                    </h4>
                    <p className="text-xs text-[var(--br-muted)] mt-0.5">
                      {section.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenNoteSectionId(
                        openNoteSectionId === section.id ? null : section.id
                      )
                    }
                    className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-1 border text-xs font-medium transition-colors cursor-pointer",
                      section.userNote.trim()
                        ? "bg-[var(--br-dark-band)] text-[var(--br-dark-ink)] border-[var(--br-dark-band)]"
                        : "bg-[var(--br-surface)] text-[var(--br-ink-2)] border-[var(--br-border)] hover:border-[var(--br-border-strong)]"
                    )}
                  >
                    <StickyNote className="w-3 h-3" />
                    {section.userNote.trim() ? "Edit Note" : "Add Note"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const newId = `custom_${Date.now()}`;
                      updateSection(section.id, (s) => ({
                        ...s,
                        items: [
                          ...s.items,
                          {
                            id: newId,
                            text: "New note or scope line — edit inline.",
                            status: "NOTE",
                            sourceType: "User Note",
                          },
                        ],
                      }));
                      setEditingItemId(newId);
                      setEditingText("New note or scope line — edit inline.");
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[var(--br-surface)] border border-[var(--br-border)] hover:border-[var(--br-border-strong)] text-xs font-medium text-[var(--br-ink)] cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Line
                  </button>
                </div>
              </div>

              <div className="p-4 sm:p-6 space-y-3 font-sans">
                {section.items.map((item) => {
                  if (item.removed) {
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 px-3 py-2 bg-[var(--br-bg)] border border-dashed border-[var(--br-border)] text-xs text-[var(--br-muted)]"
                      >
                        <span className="line-through truncate">{item.text}</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(section.id, (s) => ({
                              ...s,
                              items: s.items.map((i) =>
                                i.id === item.id ? { ...i, removed: false } : i
                              ),
                            }))
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--br-ink)] hover:text-[var(--br-accent)] shrink-0 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Restore
                        </button>
                      </div>
                    );
                  }

                  const isEditing = editingItemId === item.id;

                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "p-3.5 border border-[var(--br-border)]",
                        item.status === "CONFIRMED" &&
                          "bg-[var(--br-bg)] border-l-[3px] border-l-[var(--br-accent)]",
                        item.status === "UNCLEAR" &&
                          "bg-[var(--br-peach)]/55 border-l-[3px] border-l-[var(--br-peach-ink)]",
                        item.status === "MISSING" && "bg-[var(--br-card)]/65",
                        item.status === "NOTE" && "bg-[var(--br-surface)]"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "px-2 py-0.5 text-[10px] uppercase tracking-[0.06em] font-semibold",
                              item.status === "CONFIRMED" &&
                                "bg-[var(--br-accent-soft)] text-[var(--br-accent)]",
                              item.status === "UNCLEAR" &&
                                "bg-[var(--br-peach)] text-[var(--br-peach-ink)] border border-[var(--br-peach-border)]",
                              item.status === "MISSING" &&
                                "bg-[var(--br-missing-badge-bg)] text-[var(--br-missing-badge-ink)]",
                              item.status === "NOTE" &&
                                "bg-[var(--br-card)] text-[var(--br-ink)] border border-[var(--br-border)]"
                            )}
                          >
                            {item.status === "CONFIRMED"
                              ? "CONFIRMED"
                              : item.status === "NOTE"
                                ? "USER NOTE"
                                : `${item.status} · To be confirmed`}
                          </span>
                          <span className="text-[11px] text-[var(--br-muted)]">
                            {item.sourceType}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          {!isEditing ? (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItemId(item.id);
                                setEditingText(item.text);
                              }}
                              aria-label="Edit brief line"
                              className="text-[var(--br-muted)] hover:text-[var(--br-ink)] p-1 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                updateSection(section.id, (s) => ({
                                  ...s,
                                  items: s.items.map((i) =>
                                    i.id === item.id
                                      ? { ...i, text: editingText }
                                      : i
                                  ),
                                }));
                                setEditingItemId(null);
                                onNotify("Brief item updated.", "success");
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[var(--br-accent)] text-white text-[11px] font-semibold cursor-pointer"
                            >
                              <Check className="w-3 h-3" />
                              Save
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(section.id, (s) => ({
                                ...s,
                                items: s.items.map((i) =>
                                  i.id === item.id ? { ...i, removed: true } : i
                                ),
                              }))
                            }
                            aria-label="Remove brief line"
                            className="text-[var(--br-muted)] hover:text-[var(--br-accent)] p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isEditing ? (
                        <textarea
                          rows={2}
                          value={editingText}
                          onChange={(e) => setEditingText(e.target.value)}
                          className="w-full bg-[var(--br-surface)] border border-[var(--br-accent)] px-3 py-2 text-sm text-[var(--br-ink)] focus:outline-none"
                        />
                      ) : (
                        <p className="text-[14.5px] text-[var(--br-ink)] leading-[1.65]">
                          {item.text}
                        </p>
                      )}

                      {item.evidenceQuote && !isEditing && (
                        <p className="text-xs italic text-[var(--br-muted)] mt-1.5 border-l-2 border-[var(--br-accent)]/60 pl-2.5">
                          Evidence: &ldquo;{item.evidenceQuote}&rdquo;
                        </p>
                      )}
                    </div>
                  );
                })}

                {removedCount > 0 && activeCount === 0 && (
                  <p className="text-xs text-[var(--br-muted)] italic">
                    All lines removed from this section. Restore a line or add a note.
                  </p>
                )}

                {(openNoteSectionId === section.id ||
                  section.userNote.trim().length > 0) && (
                  <div className="pt-2">
                    <label
                      htmlFor={`note-${section.id}`}
                      className="text-xs font-medium text-[var(--br-muted)] block mb-1.5"
                    >
                      User Note (Appended to Exports)
                    </label>
                    <textarea
                      id={`note-${section.id}`}
                      rows={2}
                      value={section.userNote}
                      onChange={(e) =>
                        updateSection(section.id, (s) => ({
                          ...s,
                          userNote: e.target.value,
                        }))
                      }
                      placeholder="Add internal reminders, assumptions to verify, or meeting notes..."
                      className="w-full bg-[var(--br-bg)] border border-[var(--br-border)] focus:border-[var(--br-accent)] px-3 py-2 text-sm text-[var(--br-ink)] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
