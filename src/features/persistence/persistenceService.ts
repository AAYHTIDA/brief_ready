/**
 * Module 10: Local Persistence Service
 * Save/load/delete briefs from localStorage
 */

import { SavedBriefSnapshot } from './persistenceTypes';

const STORAGE_KEY = 'briefready_saved_briefs';

function generateId(): string {
  return `saved_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
}

export function loadSavedBriefs(): SavedBriefSnapshot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedBriefSnapshot[];
  } catch {
    return [];
  }
}

export function saveBrief(snapshot: Omit<SavedBriefSnapshot, 'id' | 'savedAt'>): SavedBriefSnapshot {
  const existing = loadSavedBriefs();
  const saved: SavedBriefSnapshot = {
    ...snapshot,
    id: generateId(),
    savedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([saved, ...existing]));
  return saved;
}

export function deleteSavedBrief(id: string): void {
  const updated = loadSavedBriefs().filter((b) => b.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function clearAllSavedBriefs(): void {
  localStorage.removeItem(STORAGE_KEY);
}
