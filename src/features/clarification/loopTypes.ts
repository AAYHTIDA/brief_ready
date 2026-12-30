/**
 * Module 9: Clarification Loop
 * Type definitions for loop state and regeneration
 */

import { DraftBrief } from '../brief-generation/briefTypes';
import { DeliverablesResult } from '../deliverables/deliverablesTypes';
import { ClarificationResult } from './clarificationTypes';

export interface LoopIteration {
  iterationNumber: number;
  triggeredAt: string;
  answersApplied: number;
  readinessBefore: number;
  readinessAfter: number;
  newlyResolvedCategories: string[];
}

export interface ClarificationLoopState {
  isRegenerating: boolean;
  iterationCount: number;
  iterations: LoopIteration[];
  lastRegeneratedAt: string | null;
  // updated outputs after each loop
  updatedBrief: DraftBrief | null;
  updatedDeliverables: DeliverablesResult | null;
  updatedClarification: ClarificationResult | null;
  updatedReadiness: number;
  canRegenerateMore: boolean;
}
