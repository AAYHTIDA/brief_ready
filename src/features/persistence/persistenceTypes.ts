/**
 * Module 10: Export, Copy & Local Persistence
 * Type definitions
 */

import { DraftBrief } from '../brief-generation/briefTypes';
import { DeliverablesResult } from '../deliverables/deliverablesTypes';
import { ClarificationResult } from '../clarification/clarificationTypes';
import { LoopIteration } from '../clarification/loopTypes';

export interface SavedBriefSnapshot {
  id: string;
  savedAt: string;
  projectTitle: string;
  originalRequestText: string;
  readinessPercentage: number;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  loopIterationCount: number;
  brief: DraftBrief;
  deliverablesResult: DeliverablesResult;
  clarificationResult: ClarificationResult;
  loopIterations: LoopIteration[];
}

export type ExportFormat = 'markdown' | 'text' | 'json';
