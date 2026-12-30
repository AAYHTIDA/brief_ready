/**
 * Module 6: Draft Brief Generator
 * State management for generated briefs
 */

import { create } from 'zustand';
import { DraftBrief, BriefGenerationOptions } from './briefTypes';

interface BriefState {
  currentBrief: DraftBrief | null;
  isGenerating: boolean;
  generationWarnings: string[];
  missingCriticalInfo: string[];
  error: string | null;
}

interface BriefActions {
  setCurrentBrief: (brief: DraftBrief | null) => void;
  setGenerating: (isGenerating: boolean) => void;
  setWarnings: (warnings: string[]) => void;
  setMissingInfo: (info: string[]) => void;
  setError: (error: string | null) => void;
  clearBrief: () => void;
}

type BriefStore = BriefState & BriefActions;

export const useBriefStore = create<BriefStore>((set) => ({
  // State
  currentBrief: null,
  isGenerating: false,
  generationWarnings: [],
  missingCriticalInfo: [],
  error: null,

  // Actions
  setCurrentBrief: (brief) => set({ currentBrief: brief }),
  
  setGenerating: (isGenerating) => set({ isGenerating }),
  
  setWarnings: (warnings) => set({ generationWarnings: warnings }),
  
  setMissingInfo: (info) => set({ missingCriticalInfo: info }),
  
  setError: (error) => set({ error }),
  
  clearBrief: () =>
    set({
      currentBrief: null,
      isGenerating: false,
      generationWarnings: [],
      missingCriticalInfo: [],
      error: null,
    }),
}));
