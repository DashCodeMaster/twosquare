import type { AnalysisResponse } from "./schema";

export type BriefStatus = "Ready" | "In review" | "Draft";

export type SavedBrief = {
  id: string;
  title: string;
  status: BriefStatus;
  originalRequest: string;
  analysis: AnalysisResponse;
  editableBrief: string;
  createdAt: string;
  updatedAt: string;
};

export const BRIEFS_STORAGE_KEY = "briefready-saved-briefs";

export function createSavedBrief(
  analysis: AnalysisResponse,
  editableBrief: string,
  status: BriefStatus = "In review",
): SavedBrief {
  const now = new Date().toISOString();
  const firstConfirmed = analysis.confirmed[0]?.title;
  return {
    id: typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title: firstConfirmed ? `${firstConfirmed} brief` : "Untitled project brief",
    status,
    originalRequest: analysis.originalRequest,
    analysis,
    editableBrief,
    createdAt: now,
    updatedAt: now,
  };
}

export function readSavedBriefs(): SavedBrief[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BRIEFS_STORAGE_KEY);
    if (!raw) return [];
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is SavedBrief =>
      !!item &&
      typeof item === "object" &&
      typeof (item as SavedBrief).id === "string" &&
      typeof (item as SavedBrief).title === "string" &&
      typeof (item as SavedBrief).analysis === "object",
    );
  } catch {
    return [];
  }
}

export function writeSavedBriefs(briefs: SavedBrief[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(BRIEFS_STORAGE_KEY, JSON.stringify(briefs));
  window.dispatchEvent(new Event("briefready-briefs-change"));
}

export function upsertSavedBrief(brief: SavedBrief) {
  const briefs = readSavedBriefs();
  const existingIndex = briefs.findIndex((item) => item.id === brief.id);
  if (existingIndex >= 0) briefs[existingIndex] = brief;
  else briefs.unshift(brief);
  writeSavedBriefs(briefs);
}

export function deleteSavedBrief(id: string) {
  writeSavedBriefs(readSavedBriefs().filter((brief) => brief.id !== id));
}
