import type { BriefDiffEntry, BriefSectionItem, ProjectBrief } from "./types";

function itemKey(item: BriefSectionItem, sectionId: string): string {
  return item.findingId ? `${sectionId}:f:${item.findingId}` : `${sectionId}:i:${item.id}`;
}

/**
 * Compares an older ProjectBrief snapshot against a newer snapshot and returns
 * human-readable additions, removals, text edits, and status transitions.
 */
export function computeBriefDiff(
  previous: ProjectBrief,
  current: ProjectBrief
): BriefDiffEntry[] {
  const entries: BriefDiffEntry[] = [];
  const prevMap = new Map<
    string,
    { sectionNumber: string; sectionTitle: string; item: BriefSectionItem }
  >();

  for (const section of previous.sections) {
    for (const item of section.items) {
      if (item.removed) continue;
      prevMap.set(itemKey(item, section.id), {
        sectionNumber: section.number,
        sectionTitle: section.title,
        item,
      });
    }
  }

  const seenKeys = new Set<string>();

  for (const section of current.sections) {
    for (const item of section.items) {
      if (item.removed) continue;
      const key = itemKey(item, section.id);
      seenKeys.add(key);
      const prev = prevMap.get(key);

      if (!prev) {
        entries.push({
          id: `add:${key}`,
          sectionNumber: section.number,
          sectionTitle: section.title,
          kind: "added",
          afterText: item.text,
          afterStatus: item.status,
        });
        continue;
      }

      const statusChanged = prev.item.status !== item.status;
      const textChanged = prev.item.text.trim() !== item.text.trim();

      if (statusChanged) {
        entries.push({
          id: `status:${key}`,
          sectionNumber: section.number,
          sectionTitle: section.title,
          kind: "status_changed",
          beforeText: prev.item.text,
          afterText: item.text,
          beforeStatus: prev.item.status,
          afterStatus: item.status,
        });
      } else if (textChanged) {
        entries.push({
          id: `edit:${key}`,
          sectionNumber: section.number,
          sectionTitle: section.title,
          kind: "updated",
          beforeText: prev.item.text,
          afterText: item.text,
          beforeStatus: prev.item.status,
          afterStatus: item.status,
        });
      }
    }
  }

  for (const [key, prev] of prevMap.entries()) {
    if (!seenKeys.has(key)) {
      entries.push({
        id: `rem:${key}`,
        sectionNumber: prev.sectionNumber,
        sectionTitle: prev.sectionTitle,
        kind: "removed",
        beforeText: prev.item.text,
        beforeStatus: prev.item.status,
      });
    }
  }

  return entries;
}
