/**
 * Module 10: Persistence Store
 * Manages saved briefs state
 */

import { create } from 'zustand';
import { SavedBriefSnapshot } from './persistenceTypes';
import { loadSavedBriefs, saveBrief, deleteSavedBrief, clearAllSavedBriefs } from './persistenceService';

interface PersistenceState {
  savedBriefs: SavedBriefSnapshot[];
  loadBriefs: () => void;
  saveCurrentBrief: (snapshot: Omit<SavedBriefSnapshot, 'id' | 'savedAt'>) => SavedBriefSnapshot;
  deleteBrief: (id: string) => void;
  clearAll: () => void;
}

export const usePersistenceStore = create<PersistenceState>((set) => ({
  savedBriefs: loadSavedBriefs(),

  loadBriefs: () => set({ savedBriefs: loadSavedBriefs() }),

  saveCurrentBrief: (snapshot) => {
    const saved = saveBrief(snapshot);
    set({ savedBriefs: loadSavedBriefs() });
    return saved;
  },

  deleteBrief: (id) => {
    deleteSavedBrief(id);
    set({ savedBriefs: loadSavedBriefs() });
  },

  clearAll: () => {
    clearAllSavedBriefs();
    set({ savedBriefs: [] });
  },
}));
